import { Router } from 'express';
import {
  getFeatures,
  getFeatureById,
  createFeature,
  deleteFeature,
} from '../controllers/features.controller';

const router = Router();

router.get('/', getFeatures);
router.get('/:id', getFeatureById);
router.post('/', createFeature);
router.delete('/:id', deleteFeature);

export default router;
