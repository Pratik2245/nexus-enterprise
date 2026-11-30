
import * as employeeRepository from '../repositories/employee.repository';
import { AppError } from '../utils/app-error';

type EmployeeStatus = 'ACTIVE' | 'INACTIVE';

type EmployeeSortField =
    | 'firstName'
    | 'lastName'
    | 'email'
    | 'department'
    | 'designation'
    | 'createdAt';

type SortOrder = 'asc' | 'desc';

// Get all employees
export const getAllEmployees = async (
    page: number,
    limit: number,
    search?: string,
    status?: EmployeeStatus,
    department?: string,
    sortBy: EmployeeSortField = 'createdAt',
    sortOrder: SortOrder = 'desc'
) => {
    const offset = (page - 1) * limit;

    const result = await employeeRepository.findAllEmployees(
        limit,
        offset,
        search,
        status,
        department,
        sortBy,
        sortOrder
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

// Get employee by ID
export const getEmployeeById = async (id: number) => {
    const employee = await employeeRepository.findEmployeeById(id);

    if (!employee) {
        throw new AppError(404, 'Employee not found');
    }

    return employee;
};

// Create employee
export const createNewEmployee = async (data: {
    employeeCode: string;
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    designation: string;
    status?: EmployeeStatus;
}) => {
    const employeeData = {
        ...data,
        employeeCode: data.employeeCode.trim().toUpperCase(),
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim().toLowerCase(),
        department: data.department.trim(),
        designation: data.designation.trim(),
    };

    return employeeRepository.createEmployee(employeeData);
};

// Update employee
export const updateExistingEmployee = async (
    id: number,
    data: {
        employeeCode?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
        department?: string;
        designation?: string;
        status?: EmployeeStatus;
    }
) => {
    await getEmployeeById(id);

    const employeeData = {
        ...data,
        ...(data.employeeCode !== undefined && {
            employeeCode: data.employeeCode.trim().toUpperCase(),
        }),
        ...(data.firstName !== undefined && {
            firstName: data.firstName.trim(),
        }),
        ...(data.lastName !== undefined && {
            lastName: data.lastName.trim(),
        }),
        ...(data.email !== undefined && {
            email: data.email.trim().toLowerCase(),
        }),
        ...(data.department !== undefined && {
            department: data.department.trim(),
        }),
        ...(data.designation !== undefined && {
            designation: data.designation.trim(),
        }),
    };

    return employeeRepository.updateEmployee(id, employeeData);
};

// Delete employee
export const removeEmployee = async (id: number) => {
    await getEmployeeById(id);

    const deletedEmployee =
        await employeeRepository.deleteEmployee(id);

    if (!deletedEmployee) {
        throw new AppError(404, 'Employee not found');
    }

    return deletedEmployee;
};
