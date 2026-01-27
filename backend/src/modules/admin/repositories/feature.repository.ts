import { Prisma } from '@prisma/client';
import { prisma } from '../../../lib/prisma';

export class FeatureRepository {
  async findAll() {
    return prisma.feature.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        entitlements: {
          select: {
            entitlementId: true,
          },
        },
      },
    });
  }

  async findById(id: string) {
    return prisma.feature.findUnique({
      where: { id },
      include: {
        entitlements: {
          select: {
            entitlementId: true,
          },
        },
      },
    });
  }

  async create(data: Prisma.FeatureCreateInput) {
    return prisma.feature.create({
      data,
    });
  }

  async delete(id: string) {
    return prisma.feature.delete({
      where: { id },
    });
  }

  async exists(id: string): Promise<boolean> {
    const feature = await prisma.feature.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!feature;
  }
}
