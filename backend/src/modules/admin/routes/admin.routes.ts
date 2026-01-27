import { Router } from 'express';
import usersRoutes from './users.routes';
import entitlementsRoutes from './entitlements.routes';
import assignmentsRoutes from './assignments.routes';
import featuresRoutes from './features.routes';

const router = Router();

router.use('/admin/users', usersRoutes);
router.use('/admin/entitlements', entitlementsRoutes);
router.use('/admin/assignments', assignmentsRoutes);
router.use('/admin/features', featuresRoutes);

export default router;
