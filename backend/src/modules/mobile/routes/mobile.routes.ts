import { Router } from 'express';
import { getUserEntitlements } from '../controllers/entitlements.controller';

const router = Router();

router.get('/entitlements/:userId', getUserEntitlements);

export default router;
