
import { z } from 'zod';

export const createApprovalSchema = z.object({
    title: z.string().trim().min(3).max(255),
    description: z.string().trim().optional(),
    requestedBy: z.number().int().positive(),
    assignedTo: z.number().int().positive(),
});

export const reviewApprovalSchema = z.object({
    reviewerId: z.number().int().positive(),
    decision: z.enum(['APPROVED', 'REJECTED']),
    comments: z.string().trim().optional(),
});

export const approvalIdSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export const updateApprovalSchema = z.object({
    title: z.string().trim().min(3).max(255).optional(),
    description: z.string().trim().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: 'At least one field is required' },
);
