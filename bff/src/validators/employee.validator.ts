
import { z } from 'zod';

const employeeStatusSchema = z.enum([
    'ACTIVE',
    'INACTIVE',
]);

export const createEmployeeSchema = z.object({
    employeeCode: z.string()
        .trim()
        .min(2)
        .max(50),

    firstName: z.string()
        .trim()
        .min(2)
        .max(100),

    lastName: z.string()
        .trim()
        .min(2)
        .max(100),

    email: z.string()
        .trim()
        .email()
        .max(255),

    department: z.string()
        .trim()
        .min(2)
        .max(100),

    designation: z.string()
        .trim()
        .min(2)
        .max(100),

    status: employeeStatusSchema.optional(),
});

export const updateEmployeeSchema = z.object({
    employeeCode: z.string().trim().min(2).max(50).optional(),

    firstName: z.string().trim().min(2).max(100).optional(),

    lastName: z.string().trim().min(2).max(100).optional(),

    email: z.string().trim().email().max(255).optional(),

    department: z.string().trim().min(2).max(100).optional(),

    designation: z.string().trim().min(2).max(100).optional(),

    status: employeeStatusSchema.optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: 'At least one field must be provided',
    }
);
