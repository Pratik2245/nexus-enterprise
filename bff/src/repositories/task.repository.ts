
import { db } from '../db';
import { tasks, taskStatusEnum, taskPriorityEnum } from '../db/schema';

import {
    and,
    or,
    eq,
    ilike,
    asc,
    desc,
    count,
} from 'drizzle-orm';

type TaskStatus = typeof taskStatusEnum.enumValues[number];
type TaskPriority = typeof taskPriorityEnum.enumValues[number];

type TaskSortField = 'title' | 'status' | 'priority' | 'dueDate' | 'createdAt';
type SortOrder = 'asc' | 'desc';

// CREATE TASK
export const createTask = async (
    data: typeof tasks.$inferInsert,
) => {
    const [task] = await db
        .insert(tasks)
        .values(data)
        .returning();

    return task;
};

// GET ALL TASKS WITH FILTERING AND PAGINATION
export const findAllTasks = async (
    limit: number,
    offset: number,
    projectId?: number,
    search?: string,
    status?: TaskStatus,
    priority?: TaskPriority,
    sortBy: TaskSortField = 'createdAt',
    sortOrder: SortOrder = 'desc',
) => {
    const conditions = [];

    if (projectId !== undefined) {
        conditions.push(eq(tasks.projectId, projectId));
    }

    if (search) {
        conditions.push(ilike(tasks.title, `%${search}%`));
    }

    if (status) {
        conditions.push(eq(tasks.status, status));
    }

    if (priority) {
        conditions.push(eq(tasks.priority, priority));
    }

    const whereCondition = conditions.length
        ? and(...conditions)
        : undefined;

    const sortColumns = {
        title: tasks.title,
        status: tasks.status,
        priority: tasks.priority,
        dueDate: tasks.dueDate,
        createdAt: tasks.createdAt,
    };

    const orderBy = sortOrder === 'asc'
        ? asc(sortColumns[sortBy])
        : desc(sortColumns[sortBy]);

    const [data, totalResult] = await Promise.all([
        db.select()
            .from(tasks)
            .where(whereCondition)
            .orderBy(orderBy)
            .limit(limit)
            .offset(offset),

        db.select({ total: count() })
            .from(tasks)
            .where(whereCondition),
    ]);

    return {
        data,
        total: totalResult[0].total,
    };
};

// GET TASK BY ID
export const findTaskById = async (id: number) => {
    const [task] = await db
        .select()
        .from(tasks)
        .where(eq(tasks.id, id));

    return task;
};

// UPDATE TASK
export const updateTask = async (
    id: number,
    data: Partial<typeof tasks.$inferInsert>,
) => {
    const [task] = await db
        .update(tasks)
        .set({
            ...data,
            updatedAt: new Date(),
        })
        .where(eq(tasks.id, id))
        .returning();

    return task;
};

// DELETE TASK
export const deleteTask = async (id: number) => {
    const [task] = await db
        .delete(tasks)
        .where(eq(tasks.id, id))
        .returning();

    return task;
};
