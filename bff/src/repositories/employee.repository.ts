
import { db } from '../db';
import { employees, employeeStatusEnum } from '../db/schema';
import {
    eq,
    ilike,
    and,
    or,
    asc,
    desc,
    count,
} from 'drizzle-orm';

type EmployeeStatus = typeof employeeStatusEnum.enumValues[number];

type EmployeeSortField =
    | 'firstName'
    | 'lastName'
    | 'email'
    | 'department'
    | 'designation'
    | 'createdAt';

type SortOrder = 'asc' | 'desc';

// Create employee
export const createEmployee = async (
    data: typeof employees.$inferInsert
) => {
    const [employee] = await db
        .insert(employees)
        .values(data)
        .returning();

    return employee;
};

// Fetch employees with pagination, filtering and sorting
export const findAllEmployees = async (
    limit: number,
    offset: number,
    search?: string,
    status?: EmployeeStatus,
    department?: string,
    sortBy: EmployeeSortField = 'createdAt',
    sortOrder: SortOrder = 'desc'
) => {
    const conditions = [];

    if (search) {
        conditions.push(
            ilike(employees.firstName, `%${search}%`),
            ilike(employees.lastName, `%${search}%`),
            ilike(employees.email, `%${search}%`),
            ilike(employees.employeeCode, `%${search}%`)
        );
    }

    if (status) {
        conditions.push(eq(employees.status, status));
    }

    if (department) {
        conditions.push(
            ilike(employees.department, department)
        );
    }

    // Search fields use OR; other filters use AND.
    const searchConditions = search
        ? conditions.slice(0, 4)
        : [];

    const otherConditions = search
        ? conditions.slice(4)
        : conditions;

    const whereCondition = and(
        ...(searchConditions.length
            ? [or(...searchConditions)]
            : []),
        ...otherConditions
    );

    const sortColumns = {
        firstName: employees.firstName,
        lastName: employees.lastName,
        email: employees.email,
        department: employees.department,
        designation: employees.designation,
        createdAt: employees.createdAt,
    };

    const orderBy =
        sortOrder === 'asc'
            ? asc(sortColumns[sortBy])
            : desc(sortColumns[sortBy]);

    const [data, totalResult] = await Promise.all([
        db.select()
            .from(employees)
            .where(whereCondition)
            .orderBy(orderBy)
            .limit(limit)
            .offset(offset),

        db.select({ total: count() })
            .from(employees)
            .where(whereCondition),
    ]);

    return {
        data,
        total: totalResult[0].total,
    };
};

// Find employee by ID
export const findEmployeeById = async (id: number) => {
    const [employee] = await db
        .select()
        .from(employees)
        .where(eq(employees.id, id));

    return employee;
};

// Update employee
export const updateEmployee = async (
    id: number,
    data: Partial<typeof employees.$inferInsert>
) => {
    const [employee] = await db
        .update(employees)
        .set({
            ...data,
            updatedAt: new Date(),
        })
        .where(eq(employees.id, id))
        .returning();

    return employee;
};

// Delete employee
export const deleteEmployee = async (id: number) => {
    const [employee] = await db
        .delete(employees)
        .where(eq(employees.id, id))
        .returning();

    return employee;
};
