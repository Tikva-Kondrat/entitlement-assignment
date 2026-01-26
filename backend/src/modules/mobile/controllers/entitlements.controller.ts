import { Request, Response } from 'express';
import { MobileEntitlementService } from '../services/entitlement.service';
import { BadRequestError } from '../../../shared';

const mobileEntitlementService = new MobileEntitlementService();

/**
 * Get effective entitlements for a user
 * GET /api/mobile/entitlements/:userId
 */
export const getUserEntitlements = async (req: Request, res: Response) => {
  const { userId } = req.params;

  // Validate userId
  if (!userId || userId.trim() === '') {
    throw new BadRequestError('Invalid userId parameter');
  }

  const effectiveEntitlements = await mobileEntitlementService.getEffectiveEntitlements(
    userId.trim()
  );

  res.json(effectiveEntitlements);
};
