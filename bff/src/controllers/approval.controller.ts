
import { Request, Response, NextFunction } from 'express';
import * as approvalService from '../services/approval.service';

export async function getAllApprovals(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const result = await approvalService.getAllApprovals(
            res.locals.validatedQuery,
        );

        res.status(200).json({
            success: true,
            message: 'Approvals fetched successfully',
            ...result,
        });
    } catch (error) {
        next(error);
    }
}

export async function getApprovalById(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const approval = await approvalService.getApprovalById(
            Number(req.params.id),
        );

        res.status(200).json({
            success: true,
            message: 'Approval fetched successfully',
            data: approval,
        });
    } catch (error) {
        next(error);
    }
}

export async function createApproval(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const approval = await approvalService.createNewApproval(req.body);

        res.status(201).json({
            success: true,
            message: 'Approval request created successfully',
            data: approval,
        });
    } catch (error) {
        next(error);
    }
}

export async function reviewApproval(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        const { reviewerId, decision, comments } = req.body;

        const approval = await approvalService.reviewApproval(
            Number(req.params.id),
            reviewerId,
            decision,
            comments,
        );

        res.status(200).json({
            success: true,
            message: 'Approval reviewed successfully',
            data: approval,
        });
    } catch (error) {
        next(error);
    }
}

export async function deleteApproval(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    try {
        await approvalService.removeApproval(Number(req.params.id));

        res.status(200).json({
            success: true,
            message: 'Approval deleted successfully',
        });
    } catch (error) {
        next(error);
    }
}
