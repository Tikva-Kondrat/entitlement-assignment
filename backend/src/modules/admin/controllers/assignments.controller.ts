import { Request, Response } from 'express';
import {AssignmentService} from "../services";

const assignmentService = new AssignmentService();

export const assignEntitlementToUsers = async (req: Request, res: Response) => {
  const { entitlementId, userIds } = req.body;
  const result = await assignmentService.assignEntitlementToUsers(
    entitlementId,
    userIds
  );
  res.status(201).json({
    success: true,
    data: result,
    message: `Assigned entitlement to ${result.assigned} user(s)`,
  });
};

export const unassignEntitlementFromUsers = async (
  req: Request,
  res: Response
) => {
  const { entitlementId, userIds } = req.body;
  const result = await assignmentService.unassignEntitlementFromUsers(
    entitlementId,
    userIds
  );
  res.json({
    success: true,
    data: result,
    message: `Unassigned entitlement from ${result.unassigned} user(s)`,
  });
};

export const getUserEntitlements = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const userEntitlements = await assignmentService.getUserEntitlements(userId);
  res.json({ success: true, data: userEntitlements });
};
