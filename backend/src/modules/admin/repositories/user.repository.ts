
import { Prisma } from '.prisma/client/client';
import { prisma } from '../../../lib/prisma';

export class UserRepository {
  async findAll(includeEntitlements = true) {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: includeEntitlements
        ? {
            userEntitlements: {
              include: {
                entitlement: true,
              },
            },
          }
        : undefined,
    });
  }

  async findById(id: string, includeEntitlements = true) {
    return prisma.user.findUnique({
      where: { id },
      include: includeEntitlements
        ? {
            userEntitlements: {
              include: {
                entitlement: true,
              },
            },
          }
        : undefined,
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({
      data,
    });
  }

  async update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  }

  async exists(id: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!user;
  }
}
