
import { Request, Response, NextFunction } from 'express';
import * as projectService from '../services/project.service';

// GET /api/v1/projects
export const getAllProjects = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const query = res.locals.validatedQuery;

        const result = await projectService.getAllProjects(
            query.page,
            query.limit,
            query.search,
            query.status,
            query.sortBy,
            query.sortOrder,
        );

        res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/v1/projects/:id
export const getProjectById = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const id = Number(req.params.id);

        const project = await projectService.getProjectById(id);

        res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/v1/projects
export const createProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const project = await projectService.createNewProject(req.body);

        res.status(201).json({
            success: true,
            message: 'Project created successfully',
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/v1/projects/:id
export const updateProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const id = Number(req.params.id);

        const project = await projectService.updateExistingProject(
            id,
            req.body,
        );

        res.status(200).json({
            success: true,
            message: 'Project updated successfully',
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/v1/projects/:id
export const deleteProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const id = Number(req.params.id);

        const project = await projectService.removeProject(id);

        res.status(200).json({
            success: true,
            message: 'Project deleted successfully',
            data: project,
        });
    } catch (error) {
        next(error);
    }
};
