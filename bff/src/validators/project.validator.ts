
import { z } from 'zod';

const projectStatusSchema = z.enum([
    'PLANNED',
    'ACTIVE',
    'COMPLETED',
    'ON_HOLD',
]);

export const createProjectSchema = z.object({
    name: z.string()
        .trim()
        .min(2, 'Project name must contain at least 2 characters')
        .max(255),

    description: z.string()
        .trim()
        .max(5000)
        .nullable()
        .optional(),

    status: projectStatusSchema.optional(),

    startDate: z.iso.date().nullable().optional(),

    endDate: z.iso.date().nullable().optional(),
}).refine(
    (data) =>
        !data.startDate ||
        !data.endDate ||
        data.endDate >= data.startDate,
    {
        message: 'End date cannot be earlier than start date',
        path: ['endDate'],
    },
);

export const updateProjectSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(255)
        .optional(),

    description: z.string()
        .trim()
        .max(5000)
        .nullable()
        .optional(),

    status: projectStatusSchema.optional(),

    startDate: z.iso.date().nullable().optional(),

    endDate: z.iso.date().nullable().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: 'At least one field must be provided',
    },
);
