
import {
    db,
} from '../db';

import {
    projects,
    projectStatusEnum,
} from '../db/schema';

import {
    and,
    or,
    eq,
    ilike,
    asc,
    desc,
    count,
} from 'drizzle-orm';

type ProjectStatus = typeof projectStatusEnum.enumValues[number];

type ProjectSortField = 'name' | 'status' | 'createdAt';

type SortOrder = 'asc' | 'desc';

// Create a project
export const createProject = async (data: typeof projects.$inferInsert) => {
    const [project] = await db
        .insert(projects)
        .values(data)
        .returning();

    return project;
};

// Fetch all projects with pagination, filtering and sorting
export const findAllProjects = async (
    limit: number,
    offset: number,
    search?: string,
    status?: ProjectStatus,
    sortBy: ProjectSortField = 'createdAt',
    sortOrder: SortOrder = 'desc',
) => {
    const conditions = [];

    if (search) {
        conditions.push(
            or(
                ilike(projects.name, `%${search}%`),
                ilike(projects.description, `%${search}%`),
            ),
        );
    }

    if (status) {
        conditions.push(eq(projects.status, status));
    }

    const whereCondition = conditions.length
        ? and(...conditions)
        : undefined;

    const sortColumns = {
        name: projects.name,
        status: projects.status,
        createdAt: projects.createdAt,
    };

    const orderBy = sortOrder === 'asc'
        ? asc(sortColumns[sortBy])
        : desc(sortColumns[sortBy]);

    const [data, totalResult] = await Promise.all([
        db
            .select()
            .from(projects)
            .where(whereCondition)
            .orderBy(orderBy)
            .limit(limit)
            .offset(offset),

        db
            .select({ total: count() })
            .from(projects)
            .where(whereCondition),
    ]);

    return {
        data,
        total: totalResult[0].total,
    };
};

// Find a project by ID
export const findProjectById = async (id: number) => {
    const [project] = await db
        .select()
        .from(projects)
        .where(eq(projects.id, id));

    return project;
};

// Update a project
export const updateProject = async (
    id: number,
    data: Partial<typeof projects.$inferInsert>,
) => {
    const [project] = await db
        .update(projects)
        .set({
            ...data,
            updatedAt: new Date(),
        })
        .where(eq(projects.id, id))
        .returning();

    return project;
};

// Delete a project
export const deleteProject = async (id: number) => {
    const [project] = await db
        .delete(projects)
        .where(eq(projects.id, id))
        .returning();

    return project;
};
