import { Request, Response } from 'express';
import { AssignmentService } from '../services';
import {
  AssignEntitlementToUsersDto,
  UnassignEntitlementFromUsersDto,
} from '../dto';

const assignmentService = new AssignmentService();

export const assignEntitlementToUsers = async (req: Request, res: Response) => {
  const { entitlementId, userIds } = req.body as AssignEntitlementToUsersDto;
  await assignmentService.assignEntitlementToUsers({
    entitlementId,
    userIds,
  });
  res.status(201).json({});
};

export const unassignEntitlementFromUsers = async (
  req: Request,
  res: Response
) => {
  const { entitlementId, userIds } = req.body as UnassignEntitlementFromUsersDto;
  const result = await assignmentService.unassignEntitlementFromUsers({
    entitlementId,
    userIds,
  });
  res.json(result);
};

export const getUserEntitlements = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const userEntitlements = await assignmentService.getUserEntitlements(userId);
  res.json(userEntitlements);
};
