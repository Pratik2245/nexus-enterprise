import { Router } from 'express';
import healthRoutes from './v1/health.routes';
import userRoutes from "./v1/user.routes";
import projectRoutes from './v1/project.routes';
const router = Router();

router.use('/v1', healthRoutes);
router.use('/v1/users', userRoutes);
router.use('/v1/projects', projectRoutes);

export default router;