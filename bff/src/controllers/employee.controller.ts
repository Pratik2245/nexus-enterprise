
import { Request, Response, NextFunction } from 'express';
import * as employeeService from '../services/employee.service';

export const getAllEmployees = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            page,
            limit,
            search,
            status,
            department,
            sortBy,
            sortOrder,
        } = res.locals.validatedQuery;

        const result = await employeeService.getAllEmployees(
            page,
            limit,
            search,
            status,
            department,
            sortBy,
            sortOrder
        );

        res.status(200).json({
            success: true,
            message: 'Employees fetched successfully',
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

export const getEmployeeById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const employee = await employeeService.getEmployeeById(
            Number(req.params.id)
        );

        res.status(200).json({
            success: true,
            message: 'Employee fetched successfully',
            data: employee,
        });
    } catch (error) {
        next(error);
    }
};

export const createEmployee = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const employee = await employeeService.createNewEmployee(req.body);

        res.status(201).json({
            success: true,
            message: 'Employee created successfully',
            data: employee,
        });
    } catch (error) {
        next(error);
    }
};

export const updateEmployee = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const employee = await employeeService.updateExistingEmployee(
            Number(req.params.id),
            req.body
        );

        res.status(200).json({
            success: true,
            message: 'Employee updated successfully',
            data: employee,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteEmployee = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const employee = await employeeService.removeEmployee(
            Number(req.params.id)
        );

        res.status(200).json({
            success: true,
            message: 'Employee deleted successfully',
            data: employee,
        });
    } catch (error) {
        next(error);
    }
};
