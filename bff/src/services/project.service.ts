
import * as projectRepository from '../repositories/project.repository';
import { AppError } from '../utils/app-error';

type ProjectStatus =
    | 'PLANNED'
    | 'ACTIVE'
    | 'COMPLETED'
    | 'ON_HOLD';

type ProjectSortField = 'name' | 'status' | 'createdAt';
type SortOrder = 'asc' | 'desc';

// Get all projects
export const getAllProjects = async (
    page: number,
    limit: number,
    search?: string,
    status?: ProjectStatus,
    sortBy: ProjectSortField = 'createdAt',
    sortOrder: SortOrder = 'desc',
) => {
    const offset = (page - 1) * limit;

    const result = await projectRepository.findAllProjects(
        limit,
        offset,
        search,
        status,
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

// Get project by ID
export const getProjectById = async (id: number) => {
    const project = await projectRepository.findProjectById(id);

    if (!project) {
        throw new AppError(404, 'Project not found');
    }

    return project;
};

// Create project
export const createNewProject = async (
    data: {
        name: string;
        description?: string | null;
        status?: ProjectStatus;
        startDate?: string | null;
        endDate?: string | null;
    },
) => {
    validateProjectDates(data.startDate, data.endDate);

    return projectRepository.createProject(data);
};

// Update project
export const updateExistingProject = async (
    id: number,
    data: {
        name?: string;
        description?: string | null;
        status?: ProjectStatus;
        startDate?: string | null;
        endDate?: string | null;
    },
) => {
    const existingProject = await getProjectById(id);

    const startDate = data.startDate ?? existingProject.startDate;
    const endDate = data.endDate ?? existingProject.endDate;

    validateProjectDates(startDate, endDate);

    const updatedProject = await projectRepository.updateProject(id, data);

    if (!updatedProject) {
        throw new AppError(404, 'Project not found');
    }

    return updatedProject;
};

// Delete project
export const removeProject = async (id: number) => {
    await getProjectById(id);

    const deletedProject = await projectRepository.deleteProject(id);

    if (!deletedProject) {
        throw new AppError(404, 'Project not found');
    }

    return deletedProject;
};

// Validate project dates
const validateProjectDates = (
    startDate?: string | null,
    endDate?: string | null,
) => {
    if (startDate && endDate && endDate < startDate) {
        throw new AppError(
            400,
            'Project end date cannot be earlier than start date',
        );
    }
};
