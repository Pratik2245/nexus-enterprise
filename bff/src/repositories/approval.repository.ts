
import { eq, ilike, and, or, asc, desc, count } from 'drizzle-orm';
import { db } from '../db';
import { approvals } from '../db/schema';

export async function createApproval(data: typeof approvals.$inferInsert) {
    const [approval] = await db
        .insert(approvals)
        .values(data)
        .returning();

    return approval;
}

interface ApprovalFilters {
    page: number;
    limit: number;
    search?: string;
    status?: 'PENDING' | 'APPROVED' | 'REJECTED';
    requestedBy?: number;
    assignedTo?: number;
    sortBy?: 'createdAt' | 'updatedAt' | 'title';
    sortOrder?: 'asc' | 'desc';
}

export async function findAllApprovals(filters: ApprovalFilters) {
    const {
        page,
        limit,
        search,
        status,
        requestedBy,
        assignedTo,
        sortBy = 'createdAt',
        sortOrder = 'desc',
    } = filters;

    const conditions = [];

    if (search) {
        conditions.push(
            or(
                ilike(approvals.title, `%${search}%`),
                ilike(approvals.description, `%${search}%`),
            )!,
        );
    }

    if (status) conditions.push(eq(approvals.status, status));
    if (requestedBy) conditions.push(eq(approvals.requestedBy, requestedBy));
    if (assignedTo) conditions.push(eq(approvals.assignedTo, assignedTo));

    const whereCondition = conditions.length
        ? and(...conditions)
        : undefined;

    const sortColumns = {
        createdAt: approvals.createdAt,
        updatedAt: approvals.updatedAt,
        title: approvals.title,
    };

    const orderColumn = sortColumns[sortBy];
    const orderBy = sortOrder === 'asc'
        ? asc(orderColumn)
        : desc(orderColumn);

    const offset = (page - 1) * limit;

    const [data, totalResult] = await Promise.all([
        db
            .select({
                id: approvals.id,
                title: approvals.title,
                description: approvals.description,
                requestedBy: approvals.requestedBy,
                assignedTo: approvals.assignedTo,
                status: approvals.status,
                comments: approvals.comments,
                reviewedAt: approvals.reviewedAt,
                createdAt: approvals.createdAt,
                updatedAt: approvals.updatedAt,
            })
            .from(approvals)
            .where(whereCondition)
            .orderBy(orderBy)
            .limit(limit)
            .offset(offset),

        db
            .select({ total: count() })
            .from(approvals)
            .where(whereCondition),
    ]);

    return {
        data,
        total: Number(totalResult[0].total),
    };
}

export async function findApprovalById(id: number) {
    const [approval] = await db
        .select()
        .from(approvals)
        .where(eq(approvals.id, id))
        .limit(1);

    return approval;
}

export async function updateApproval(
    id: number,
    data: Partial<typeof approvals.$inferInsert>,
) {
    const [approval] = await db
        .update(approvals)
        .set({
            ...data,
            updatedAt: new Date(),
        })
        .where(eq(approvals.id, id))
        .returning();

    return approval;
}

export async function deleteApproval(id: number) {
    const [approval] = await db
        .delete(approvals)
        .where(eq(approvals.id, id))
        .returning();

    return approval;
}
