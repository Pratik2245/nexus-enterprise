
import { Router } from 'express';

import * as employeeController from '../../controllers/employee.controller';
import { validate } from '../../middleware/validate';

import {
    createEmployeeSchema,
    updateEmployeeSchema,
} from '../../validators/employee.validator';

import {
    employeeQuerySchema,
} from '../../validators/employee-query.validator';

const router = Router();

router.get(
    '/',
    validate(employeeQuerySchema, 'query'),
    employeeController.getAllEmployees
);

router.get('/:id', employeeController.getEmployeeById);

router.post(
    '/',
    validate(createEmployeeSchema),
    employeeController.createEmployee
);

router.patch(
    '/:id',
    validate(updateEmployeeSchema),
    employeeController.updateEmployee
);

router.delete('/:id', employeeController.deleteEmployee);

export default router;
