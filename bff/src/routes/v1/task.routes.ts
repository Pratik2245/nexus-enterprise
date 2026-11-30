
import { Router } from 'express';

import * as taskController from '../../controllers/task.controller';
import { validate } from '../../middleware/validate';

import {
    createTaskSchema,
    updateTaskSchema,
} from '../../validators/task.validator';

import { taskQuerySchema } from '../../validators/task-query.validator';

const router = Router();

router.get(
    '/',
    validate(taskQuerySchema, 'query'),
    taskController.getAllTasks
);

router.get('/:id', taskController.getTaskById);

router.post(
    '/',
    validate(createTaskSchema),
    taskController.createTask
);

router.patch(
    '/:id',
    validate(updateTaskSchema),
    taskController.updateTask
);

router.delete('/:id', taskController.deleteTask);

export default router;
