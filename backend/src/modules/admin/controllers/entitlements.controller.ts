import { Request, Response } from 'express';
import {EntitlementService} from "../services";

const entitlementService = new EntitlementService();

export const getEntitlements = async (req: Request, res: Response) => {
  const entitlements = await entitlementService.getAllEntitlements();
  res.json({ success: true, data: entitlements });
};

export const getEntitlementById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const entitlement = await entitlementService.getEntitlementById(id);
  res.json({ success: true, data: entitlement });
};

export const createEntitlement = async (req: Request, res: Response) => {
  const { name, startsAt, endsAt, features } = req.body;
  const entitlement = await entitlementService.createEntitlement({
    name,
    startsAt,
    endsAt,
    features,
  });
  res.status(201).json({ success: true, data: entitlement });
};

export const updateEntitlement = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, startsAt, endsAt, features } = req.body;
  const entitlement = await entitlementService.updateEntitlement(id, {
    name,
    startsAt,
    endsAt,
    features,
  });
  res.json({ success: true, data: entitlement });
};

export const deleteEntitlement = async (req: Request, res: Response) => {
  const { id } = req.params;
  await entitlementService.deleteEntitlement(id);
  res.json({ success: true, message: 'Entitlement deleted successfully' });
};
