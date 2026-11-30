
import { Request, Response, NextFunction } from 'express';
import * as taskService from '../services/task.service';

export const getAllTasks = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            page,
            limit,
            projectId,
            search,
            status,
            priority,
            sortBy,
            sortOrder,
        } = res.locals.validatedQuery;

        const result = await taskService.getAllTasks(
            page,
            limit,
            projectId,
            search,
            status,
            priority,
            sortBy,
            sortOrder
        );

        res.status(200).json({
            success: true,
            message: 'Tasks fetched successfully',
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const getTaskById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const task = await taskService.getTaskById(Number(req.params.id));

        res.status(200).json({
            success: true,
            message: 'Task fetched successfully',
            data: task,
        });
    } catch (error) {
        next(error);
    }
};

export const createTask = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const task = await taskService.createNewTask(req.body);

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task,
        });
    } catch (error) {
        next(error);
    }
};

export const updateTask = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const task = await taskService.updateExistingTask(
            Number(req.params.id),
            req.body
        );

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: task,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteTask = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const task = await taskService.removeTask(Number(req.params.id));

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
            data: task,
        });
    } catch (error) {
        next(error);
    }
};
