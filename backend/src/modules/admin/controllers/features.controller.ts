import { Request, Response } from 'express';
import { FeatureService } from '../services';

const featureService = new FeatureService();

export const getFeatures = async (req: Request, res: Response) => {
  const features = await featureService.getAllFeatures();
  res.json(features);
};

export const getFeatureById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const feature = await featureService.getFeatureById(id);
  res.json(feature);
};

export const createFeature = async (req: Request, res: Response) => {
  const { id, isPremium } = req.body;
  const feature = await featureService.createFeature({ id, isPremium });
  res.status(201).json(feature);
};

export const deleteFeature = async (req: Request, res: Response) => {
  const { id } = req.params;
  await featureService.deleteFeature(id);
  res.status(204).send();
};
