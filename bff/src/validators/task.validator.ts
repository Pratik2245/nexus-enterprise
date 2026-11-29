
import { z } from 'zod';

const taskStatusSchema = z.enum([
    'TODO',
    'IN_PROGRESS',
    'IN_REVIEW',
    'COMPLETED',
    'CANCELLED',
]);

const taskPrioritySchema = z.enum([
    'LOW',
    'MEDIUM',
    'HIGH',
    'URGENT',
]);

export const createTaskSchema = z.object({
    projectId: z.number().int().positive(),

    title: z.string()
        .trim()
        .min(2, 'Task title must contain at least 2 characters')
        .max(255),

    description: z.string()
        .trim()
        .max(5000)
        .nullable()
        .optional(),

    status: taskStatusSchema.optional(),

    priority: taskPrioritySchema.optional(),

    dueDate: z.iso.date().nullable().optional(),
});

export const updateTaskSchema = z.object({
    projectId: z.number().int().positive().optional(),

    title: z.string().trim().min(2).max(255).optional(),

    description: z.string()
        .trim()
        .max(5000)
        .nullable()
        .optional(),

    status: taskStatusSchema.optional(),

    priority: taskPrioritySchema.optional(),

    dueDate: z.iso.date().nullable().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: 'At least one field must be provided' },
);
