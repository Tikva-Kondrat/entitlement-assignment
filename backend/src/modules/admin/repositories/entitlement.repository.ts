import { prisma } from '../../../lib/prisma';
import { Prisma } from '@prisma/client';

export class EntitlementRepository {
  async findAll() {
    return prisma.entitlement.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        startsAt: true,
        endsAt: true,
        hasPremiumFeatures: true,
        createdAt: true,
        updatedAt: true,
        features: {
          select: {
            featureId: true,
            feature: {
              select: {
                id: true,
                isPremium: true,
              },
            },
          },
        },
        _count: {
          select: {
            userEntitlements: true,
          },
        },
      },
    });
  }

  async findById(id: string) {
    return prisma.entitlement.findUnique({
      where: { id },
      include: {
        features: {
          select: {
            featureId: true,
            feature: {
              select: {
                id: true,
                isPremium: true,
              },
            },
          },
        },
      },
    });
  }

  async findUsersByEntitlementId(entitlementId: string) {
    return prisma.userEntitlement.findMany({
      where: { entitlementId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: Prisma.EntitlementCreateInput) {
    return prisma.entitlement.create({
      data,
    });
  }

  async update(id: string, data: Prisma.EntitlementUpdateInput) {
    return prisma.entitlement.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.entitlement.delete({
      where: { id },
    });
  }

  async exists(id: string): Promise<boolean> {
    const entitlement = await prisma.entitlement.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!entitlement;
  }

  async findActiveEntitlements(userId: string, now: Date = new Date()) {
    return prisma.entitlement.findMany({
      where: {
        userEntitlements: {
          some: {
            userId,
          },
        },
        startsAt: {
          lte: now,
        },
        endsAt: {
          gt: now,
        },
      },
      include: {
        userEntitlements: {
          where: {
            userId,
          },
        },
      },
    });
  }

  async findFeatureById(id: string) {
    return prisma.feature.findUnique({
      where: { id },
    });
  }

  async findFeaturesByIds(ids: string[]) {
    return prisma.feature.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }
}
