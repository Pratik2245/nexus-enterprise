
import { Router } from 'express';

import {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
} from '../../controllers/project.controller';

import { validate } from '../../middleware/validate';

import {
    createProjectSchema,
    updateProjectSchema,
} from '../../validators/project.validator';

import { projectQuerySchema } from '../../validators/project-query.validator';

const router = Router();

// GET /api/v1/projects
router.get(
    '/',
    validate(projectQuerySchema, 'query'),
    getAllProjects,
);

// GET /api/v1/projects/:id
router.get('/:id', getProjectById);

// POST /api/v1/projects
router.post(
    '/',
    validate(createProjectSchema),
    createProject,
);

// PATCH /api/v1/projects/:id
router.patch(
    '/:id',
    validate(updateProjectSchema),
    updateProject,
);

// DELETE /api/v1/projects/:id
router.delete('/:id', deleteProject);

export default router;
