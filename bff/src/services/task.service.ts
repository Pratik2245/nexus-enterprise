
import * as taskRepository from '../repositories/task.repository';
import * as projectRepository from '../repositories/project.repository';
import { AppError } from '../utils/app-error';

type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELLED';
type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

type TaskSortField = 'title' | 'status' | 'priority' | 'dueDate' | 'createdAt';
type SortOrder = 'asc' | 'desc';

// GET ALL TASKS
export const getAllTasks = async (
    page: number,
    limit: number,
    projectId?: number,
    search?: string,
    status?: TaskStatus,
    priority?: TaskPriority,
    sortBy: TaskSortField = 'createdAt',
    sortOrder: SortOrder = 'desc',
) => {
    const offset = (page - 1) * limit;

    const result = await taskRepository.findAllTasks(
        limit,
        offset,
        projectId,
        search,
        status,
        priority,
        sortBy,
        sortOrder,
    );

    return {
        data: result.data,
        pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
        },
        sorting: {
            sortBy,
            sortOrder,
        },
    };
};

// GET TASK BY ID
export const getTaskById = async (id: number) => {
    const task = await taskRepository.findTaskById(id);

    if (!task) {
        throw new AppError(404, 'Task not found');
    }

    return task;
};

// CREATE TASK
export const createNewTask = async (data: {
    projectId: number;
    title: string;
    description?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
}) => {
    await validateProject(data.projectId);

    return taskRepository.createTask(data);
};

// UPDATE TASK
export const updateExistingTask = async (
    id: number,
    data: {
        projectId?: number;
        title?: string;
        description?: string | null;
        status?: TaskStatus;
        priority?: TaskPriority;
        dueDate?: string | null;
    },
) => {
    const existingTask = await getTaskById(id);

    if (
        data.projectId !== undefined &&
        data.projectId !== existingTask.projectId
    ) {
        await validateProject(data.projectId);
    }

    return taskRepository.updateTask(id, data);
};

// DELETE TASK
export const removeTask = async (id: number) => {
    await getTaskById(id);

    const deletedTask = await taskRepository.deleteTask(id);

    if (!deletedTask) {
        throw new AppError(404, 'Task not found');
    }

    return deletedTask;
};

// VALIDATE PROJECT EXISTENCE
const validateProject = async (projectId: number) => {
    const project = await projectRepository.findProjectById(projectId);

    if (!project) {
        throw new AppError(404, 'Project not found');
    }
};
