import { Request, Response } from 'express';
import { EntitlementService } from '../services';
import { CreateEntitlementDto, UpdateEntitlementDto } from '../dto';

const entitlementService = new EntitlementService();

export const getEntitlements = async (req: Request, res: Response) => {
  const entitlements = await entitlementService.getAllEntitlements();
  res.json(entitlements);
};

export const getEntitlementById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const entitlement = await entitlementService.getEntitlementById(id);
  res.json(entitlement);
};

export const createEntitlement = async (req: Request, res: Response) => {
  const { name, startsAt, endsAt, features } = req.body as CreateEntitlementDto;
  const entitlement = await entitlementService.createEntitlement({
    name,
    startsAt,
    endsAt,
    features,
  });
  res.status(201).json(entitlement);
};

export const updateEntitlement = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, startsAt, endsAt, features } = req.body as UpdateEntitlementDto;
  const entitlement = await entitlementService.updateEntitlement(id, {
    name,
    startsAt,
    endsAt,
    features,
  });
  res.json(entitlement);
};

export const deleteEntitlement = async (req: Request, res: Response) => {
  const { id } = req.params;
  await entitlementService.deleteEntitlement(id);
  res.status(204).send();
};

export const getEntitlementUsers = async (req: Request, res: Response) => {
  const { id } = req.params;
  const users = await entitlementService.getEntitlementUsers(id);
  res.json(users);
};
