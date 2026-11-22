
import { z } from 'zod';

export const projectQuerySchema = z.object({
    page: z.coerce.number()
        .int()
        .positive()
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(10),

    search: z.string()
        .trim()
        .optional(),

    status: z.enum([
        'PLANNED',
        'ACTIVE',
        'COMPLETED',
        'ON_HOLD',
    ]).optional(),

    sortBy: z.enum([
        'name',
        'status',
        'createdAt',
    ]).default('createdAt'),

    sortOrder: z.enum([
        'asc',
        'desc',
    ]).default('desc'),
});
