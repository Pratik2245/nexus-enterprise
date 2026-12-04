
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/repositories/employee.repository', () => ({
    createEmployee: vi.fn(),
    findAllEmployees: vi.fn(),
    findEmployeeById: vi.fn(),
    updateEmployee: vi.fn(),
    deleteEmployee: vi.fn(),
}));

import * as employeeRepository from '../src/repositories/employee.repository';
import {
    createNewEmployee,
    getAllEmployees,
    getEmployeeById,
    updateExistingEmployee,
    removeEmployee,
} from '../src/services/employee.service';

describe('Employee Service Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const mockEmployee = {
        id: 1,
        employeeCode: 'EMP001',
        firstName: 'Aarav',
        lastName: 'Sharma',
        email: 'aarav@example.com',
        department: 'Engineering',
        designation: 'Software Engineer',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    it('should fetch all employees with pagination', async () => {
        vi.mocked(employeeRepository.findAllEmployees).mockResolvedValue({
            data: [mockEmployee],
            total: 1,
        });

        const result = await getAllEmployees(
            1, 10, undefined, undefined, undefined, 'createdAt', 'desc',
        );

        expect(result.data).toHaveLength(1);
        expect(result.pagination.total).toBe(1);
        expect(employeeRepository.findAllEmployees).toHaveBeenCalled();
    });

    it('should fetch an employee by ID', async () => {
        vi.mocked(employeeRepository.findEmployeeById)
            .mockResolvedValue(mockEmployee);

        const result = await getEmployeeById(1);

        expect(result.id).toBe(1);
    });

    it('should throw 404 when employee is not found', async () => {
        vi.mocked(employeeRepository.findEmployeeById)
            .mockResolvedValue(undefined);

        await expect(getEmployeeById(999))
            .rejects.toMatchObject({
                statusCode: 404,
                message: 'Employee not found',
            });
    });

    it('should normalize employee code and email when creating', async () => {
        vi.mocked(employeeRepository.createEmployee)
            .mockResolvedValue(mockEmployee);

        await createNewEmployee({
            employeeCode: ' emp002 ',
            firstName: ' Test ',
            lastName: ' User ',
            email: ' TEST@EXAMPLE.COM ',
            department: ' Engineering ',
            designation: ' Developer ',
            status: 'ACTIVE',
        });

        expect(employeeRepository.createEmployee).toHaveBeenCalledWith(
            expect.objectContaining({
                employeeCode: 'EMP002',
                firstName: 'Test',
                lastName: 'User',
                email: 'test@example.com',
                department: 'Engineering',
                designation: 'Developer',
            }),
        );
    });

    it('should update an existing employee', async () => {
        vi.mocked(employeeRepository.findEmployeeById)
            .mockResolvedValue(mockEmployee);

        vi.mocked(employeeRepository.updateEmployee)
            .mockResolvedValue({
                ...mockEmployee,
                designation: 'Senior Developer',
            });

        const result = await updateExistingEmployee(1, {
            designation: 'Senior Developer',
        });

        expect(result.designation).toBe('Senior Developer');
    });

    it('should delete an existing employee', async () => {
        vi.mocked(employeeRepository.findEmployeeById)
            .mockResolvedValue(mockEmployee);

        vi.mocked(employeeRepository.deleteEmployee)
            .mockResolvedValue(mockEmployee);

        await removeEmployee(1);

        expect(employeeRepository.deleteEmployee).toHaveBeenCalledWith(1);
    });
});
