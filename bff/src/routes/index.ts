import { Router } from 'express';
import healthRoutes from './v1/health.routes';
import userRoutes from "./v1/user.routes";
import projectRoutes from './v1/project.routes';
import employeeRoutes from './v1/employee.routes';
import approvalRoutes from './v1/approval.routes';

const router = Router();
import taskRoutes from './v1/task.routes';
router.use('/v1', healthRoutes);
router.use('/v1/users', userRoutes);
router.use('/v1/projects', projectRoutes);
router.use('/v1/tasks', taskRoutes);
router.use('/v1/employees', employeeRoutes);
router.use('/v1/approvals', approvalRoutes);

export default router;