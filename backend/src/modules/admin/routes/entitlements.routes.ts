import { Router } from 'express';
import {
  getEntitlements,
  getEntitlementById,
  createEntitlement,
  updateEntitlement,
  deleteEntitlement,
} from '../controllers/entitlements.controller';

const router = Router();

router.get('/', getEntitlements);
router.get('/:id', getEntitlementById);
router.post('/', createEntitlement);
router.patch('/:id', updateEntitlement);
router.delete('/:id', deleteEntitlement);

export default router;
