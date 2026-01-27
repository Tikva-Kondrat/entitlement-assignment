
import { Prisma } from '@prisma/client';
import { prisma } from '../../../lib/prisma';

export class AssignmentRepository {
  /**
   * Assign entitlement to multiple users
   * - Uses bulk insert for performance
   * - Skips duplicates (idempotent)
   * - Relies on DB constraints for validation
   */
  async assignToUsers(
    data: { userId: string; entitlementId: string }[]
  ) {
    return prisma.userEntitlement.createMany({
      data,
      skipDuplicates: true,
    });
  }
  async create(data: Prisma.UserEntitlementCreateInput) {
    return prisma.userEntitlement.create({
      data,
      include: {
        user: true,
        entitlement: true,
      },
    });
  }

  async delete(entitlementId: string, userIds: string[]) {
    return prisma.userEntitlement.deleteMany({
      where: {
        entitlementId,
        userId: {
          in: userIds,
        },
      },
    });
  }

  async findByUserId(userId: string) {
    return prisma.userEntitlement.findMany({
      where: { userId },
      include: {
        user: true,
        entitlement: true,
      },
    });
  }
}
