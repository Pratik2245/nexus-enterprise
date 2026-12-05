
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/repositories/approval.repository', () => ({
    createApproval: vi.fn(),
    findAllApprovals: vi.fn(),
    findApprovalById: vi.fn(),
    updateApproval: vi.fn(),
    deleteApproval: vi.fn(),
}));

vi.mock('../src/repositories/employee.repository', () => ({
    findEmployeeById: vi.fn(),
}));

import * as approvalRepository from '../src/repositories/approval.repository';
import * as employeeRepository from '../src/repositories/employee.repository';

import {
    getAllApprovals,
    getApprovalById,
    createNewApproval,
    reviewApproval,
    removeApproval,
} from '../src/services/approval.service';

describe('Approval Service Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const mockEmployee = (id: number) => ({
        id,
        employeeCode: `EMP00${id}`,
        firstName: 'Test',
        lastName: 'Employee',
        email: `employee${id}@example.com`,
        department: 'Engineering',
        designation: 'Developer',
        status: 'ACTIVE' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    const mockApproval = {
        id: 1,
        title: 'Production Deployment',
        description: 'Deployment approval request',
        requestedBy: 1,
        assignedTo: 2,
        status: 'PENDING' as const,
        comments: null,
        reviewedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    it('should fetch approvals with pagination', async () => {
        vi.mocked(approvalRepository.findAllApprovals).mockResolvedValue({
            data: [mockApproval],
            total: 1,
        });

        const result = await getAllApprovals({
            page: 1,
            limit: 10,
        });

        expect(result.data).toHaveLength(1);
        expect(result.pagination.total).toBe(1);
        expect(result.pagination.totalPages).toBe(1);
    });

    it('should fetch an approval by ID', async () => {
        vi.mocked(approvalRepository.findApprovalById)
            .mockResolvedValue(mockApproval);

        const result = await getApprovalById(1);

        expect(result.id).toBe(1);
        expect(result.title).toBe('Production Deployment');
    });

    it('should throw 404 when approval does not exist', async () => {
        vi.mocked(approvalRepository.findApprovalById)
            .mockResolvedValue(undefined);

        await expect(getApprovalById(999))
            .rejects.toMatchObject({
                statusCode: 404,
                message: 'Approval not found',
            });
    });

    it('should create an approval request successfully', async () => {
        vi.mocked(employeeRepository.findEmployeeById)
            .mockResolvedValueOnce(mockEmployee(1))
            .mockResolvedValueOnce(mockEmployee(2));

        vi.mocked(approvalRepository.createApproval)
            .mockResolvedValue(mockApproval);

        const result = await createNewApproval({
            title: 'Production Deployment',
            requestedBy: 1,
            assignedTo: 2,
        });

        expect(result.status).toBe('PENDING');
        expect(approvalRepository.createApproval).toHaveBeenCalled();
    });

    it('should reject self-approval requests', async () => {
        await expect(
            createNewApproval({
                title: 'Self Approval',
                requestedBy: 1,
                assignedTo: 1,
            }),
        ).rejects.toMatchObject({
            statusCode: 400,
        });

        expect(employeeRepository.findEmployeeById).not.toHaveBeenCalled();
    });

    it('should reject requests from inactive employees', async () => {
        vi.mocked(employeeRepository.findEmployeeById)
            .mockResolvedValueOnce({
                ...mockEmployee(1),
                status: 'INACTIVE',
            })
            .mockResolvedValueOnce(mockEmployee(2));

        await expect(
            createNewApproval({
                title: 'Deployment',
                requestedBy: 1,
                assignedTo: 2,
            }),
        ).rejects.toMatchObject({
            statusCode: 400,
        });
    });

    it('should approve a pending request by its assigned approver', async () => {
        vi.mocked(approvalRepository.findApprovalById)
            .mockResolvedValue(mockApproval);

        vi.mocked(employeeRepository.findEmployeeById)
            .mockResolvedValue(mockEmployee(2));

        vi.mocked(approvalRepository.updateApproval)
            .mockResolvedValue({
                ...mockApproval,
                status: 'APPROVED',
                comments: 'Approved',
                reviewedAt: new Date(),
            });

        const result = await reviewApproval(
            1,
            2,
            'APPROVED',
            'Approved',
        );

        expect(result.status).toBe('APPROVED');
        expect(approvalRepository.updateApproval).toHaveBeenCalled();
    });

    it('should reject a review from an unauthorized employee', async () => {
        vi.mocked(approvalRepository.findApprovalById)
            .mockResolvedValue(mockApproval);

        await expect(
            reviewApproval(1, 1, 'APPROVED'),
        ).rejects.toMatchObject({
            statusCode: 403,
        });
    });

    it('should reject reviewing an already completed request', async () => {
        vi.mocked(approvalRepository.findApprovalById)
            .mockResolvedValue({
                ...mockApproval,
                status: 'APPROVED',
            });

        await expect(
            reviewApproval(1, 2, 'REJECTED'),
        ).rejects.toMatchObject({
            statusCode: 400,
        });
    });

    it('should delete an existing approval', async () => {
        vi.mocked(approvalRepository.findApprovalById)
            .mockResolvedValue(mockApproval);

        vi.mocked(approvalRepository.deleteApproval)
            .mockResolvedValue(mockApproval);

        await removeApproval(1);

        expect(approvalRepository.deleteApproval)
            .toHaveBeenCalledWith(1);
    });
});
