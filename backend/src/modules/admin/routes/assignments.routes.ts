import { Router } from 'express';
import {
  assignEntitlementToUsers,
  unassignEntitlementFromUsers,
  getUserEntitlements,
} from '../controllers/assignments.controller';

const router = Router();

router.post('/', assignEntitlementToUsers);
router.delete('/', unassignEntitlementFromUsers);
router.get('/user/:userId', getUserEntitlements);

export default router;
