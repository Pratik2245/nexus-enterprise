
import { z } from 'zod';

export const approvalQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),

    search: z.string().trim().optional(),

    status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),

    requestedBy: z.coerce.number().int().positive().optional(),
    assignedTo: z.coerce.number().int().positive().optional(),

    sortBy: z.enum([
        'createdAt',
        'updatedAt',
        'title',
    ]).default('createdAt'),

    sortOrder: z.enum(['asc', 'desc']).default('desc'),
});
