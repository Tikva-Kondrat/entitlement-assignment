import { Router } from 'express';
import usersRoutes from './users.routes';
import entitlementsRoutes from './entitlements.routes';
import assignmentsRoutes from './assignments.routes';

const router = Router();

router.use('/admin/users', usersRoutes);
router.use('/admin/entitlements', entitlementsRoutes);
router.use('/admin/assignments', assignmentsRoutes);

export default router;
