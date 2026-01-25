
import { Prisma } from '.prisma/client/client';
import { prisma } from '../../../lib/prisma';

export class AssignmentRepository {
  async create(data: Prisma.UserEntitlementCreateInput) {
    return prisma.userEntitlement.create({
      data,
      include: {
        user: true,
        entitlement: true,
      },
    });
  }

  async createMany(data: Prisma.UserEntitlementCreateManyInput[]) {
    return prisma.userEntitlement.createMany({
      data,
      skipDuplicates: true,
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

  async findByEntitlementId(entitlementId: string) {
    return prisma.userEntitlement.findMany({
      where: { entitlementId },
      include: {
        user: true,
        entitlement: true,
      },
    });
  }

  async exists(userId: string, entitlementId: string): Promise<boolean> {
    const assignment = await prisma.userEntitlement.findUnique({
      where: {
        userId_entitlementId: {
          userId,
          entitlementId,
        },
      },
      select: { id: true },
    });
    return !!assignment;
  }

  async findUsersByEntitlement(entitlementId: string) {
    return prisma.userEntitlement.findMany({
      where: { entitlementId },
      include: {
        user: true,
      },
    });
  }
}
