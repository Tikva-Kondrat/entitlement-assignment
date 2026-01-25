import { prisma } from '../../../lib/prisma';
import { Prisma } from '.prisma/client/client';

export class EntitlementRepository {
  async findAll(includeUsers = true) {
    return prisma.entitlement.findMany({
      orderBy: { createdAt: 'desc' },
      include: includeUsers
        ? {
            userEntitlements: {
              include: {
                user: true,
              },
            },
          }
        : undefined,
    });
  }

  async findById(id: string, includeUsers = true) {
    return prisma.entitlement.findUnique({
      where: { id },
      include: includeUsers
        ? {
            userEntitlements: {
              include: {
                user: true,
              },
            },
          }
        : undefined,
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
}
