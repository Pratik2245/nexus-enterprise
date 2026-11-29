
import { z } from 'zod';

export const taskQuerySchema = z.object({
    page: z.coerce.number()
        .int()
        .positive()
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(10),

    projectId: z.coerce.number()
        .int()
        .positive()
        .optional(),

    search: z.string().trim().optional(),

    status: z.enum([
        'TODO',
        'IN_PROGRESS',
        'IN_REVIEW',
        'COMPLETED',
        'CANCELLED',
    ]).optional(),

    priority: z.enum([
        'LOW',
        'MEDIUM',
        'HIGH',
        'URGENT',
    ]).optional(),

    sortBy: z.enum([
        'title',
        'status',
        'priority',
        'dueDate',
        'createdAt',
    ]).default('createdAt'),

    sortOrder: z.enum([
        'asc',
        'desc',
    ]).default('desc'),
});
