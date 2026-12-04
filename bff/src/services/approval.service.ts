
import * as approvalRepository from '../repositories/approval.repository';
import * as employeeRepository from '../repositories/employee.repository';
import { AppError } from '../utils/app-error';

interface GetApprovalsParams {
    page: number;
    limit: number;
    search?: string;
    status?: 'PENDING' | 'APPROVED' | 'REJECTED';
    requestedBy?: number;
    assignedTo?: number;
    sortBy?: 'createdAt' | 'updatedAt' | 'title';
    sortOrder?: 'asc' | 'desc';
}

export async function getAllApprovals(params: GetApprovalsParams) {
    const {
        page,
        limit,
        search,
        status,
        requestedBy,
        assignedTo,
        sortBy = 'createdAt',
        sortOrder = 'desc',
    } = params;

    const offset = (page - 1) * limit;

    const result = await approvalRepository.findAllApprovals({
        page,
        limit,
        search,
        status,
        requestedBy,
        assignedTo,
        sortBy,
        sortOrder,
    });

    return {
        data: result.data,
        pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
        },
        sorting: { sortBy, sortOrder },
    };
}

export async function getApprovalById(id: number) {
    const approval = await approvalRepository.findApprovalById(id);

    if (!approval) {
        throw new AppError(404, 'Approval not found');
    }

    return approval;
}

export async function createNewApproval(
    data: {
        title: string;
        description?: string;
        requestedBy: number;
        assignedTo: number;
    },
) {
    if (data.requestedBy === data.assignedTo) {
        throw new AppError(400, 'Requester and approver cannot be the same employee');
    }

    const requester = await employeeRepository.findEmployeeById(data.requestedBy);

    if (!requester) {
        throw new AppError(404, 'Requesting employee not found');
    }

    const approver = await employeeRepository.findEmployeeById(data.assignedTo);

    if (!approver) {
        throw new AppError(404, 'Assigned approver not found');
    }

    if (requester.status !== 'ACTIVE' || approver.status !== 'ACTIVE') {
        throw new AppError(400, 'Both employees must be active');
    }

    return approvalRepository.createApproval({
        ...data,
        status: 'PENDING',
    });
}

export async function reviewApproval(
    id: number,
    reviewerId: number,
    decision: 'APPROVED' | 'REJECTED',
    comments?: string,
) {
    const approval = await getApprovalById(id);

    if (approval.assignedTo !== reviewerId) {
        throw new AppError(403, 'Only the assigned approver can review this request');
    }

    if (approval.status !== 'PENDING') {
        throw new AppError(400, 'This approval has already been reviewed');
    }

    const reviewer = await employeeRepository.findEmployeeById(reviewerId);

    if (!reviewer || reviewer.status !== 'ACTIVE') {
        throw new AppError(403, 'Reviewer must be an active employee');
    }

    return approvalRepository.updateApproval(id, {
        status: decision,
        comments,
        reviewedAt: new Date(),
    });
}

export async function removeApproval(id: number) {
    await getApprovalById(id);

    return approvalRepository.deleteApproval(id);
}
