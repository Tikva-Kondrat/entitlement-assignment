import { EntitlementRepository } from '../repositories';
import { Prisma } from '@prisma/client';
import { NotFoundError, BadRequestError } from '../../../shared';
import {prisma} from "../../../lib/prisma";

export class EntitlementService {
  private entitlementRepository: EntitlementRepository;

  constructor(entitlementRepository?: EntitlementRepository) {
    this.entitlementRepository = entitlementRepository || new EntitlementRepository();
  }

  async getAllEntitlements() {
    return this.entitlementRepository.findAll();
  }

  async getEntitlementById(id: string) {
    const entitlement = await this.entitlementRepository.findById(id);
    if (!entitlement) {
      throw new NotFoundError('Entitlement not found');
    }
    return entitlement;
  }

  async getEntitlementUsers(id: string) {
    const entitlement = await prisma.entitlement.findUnique({
      where: { id },
      select: {
        id: true,
        userEntitlements: {
          select: {
            user: true,
          },
        },
      },
    });

    if (!entitlement) {
      throw new NotFoundError('Entitlement not found');
    }

    return entitlement.userEntitlements.map((ue) => ue.user);
  }


  async createEntitlement(data: {
    name?: string;
    startsAt: string;
    endsAt: string;
    features: string[];
  }) {
    // Validate input
    if (!data.startsAt || !data.endsAt || !data.features || !Array.isArray(data.features)) {
      throw new BadRequestError('startsAt, endsAt, and features (array) are required');
    }

    const startDate = new Date(data.startsAt);
    const endDate = new Date(data.endsAt);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new BadRequestError('Invalid date format. Use ISO 8601 format');
    }

    if (endDate <= startDate) {
      throw new BadRequestError('endsAt must be after startsAt');
    }

    if (data.features.length === 0) {
      throw new BadRequestError('At least one feature is required');
    }

    // Check if all features exist and determine if any are premium
    const features = await Promise.all(
      data.features.map(async (featureId) => {
        const feature = await this.entitlementRepository.findFeatureById(featureId);
        if (!feature) {
          throw new NotFoundError(`Feature '${featureId}' not found`);
        }
        return feature;
      })
    );

    const hasPremiumFeatures = features.some((f) => f.isPremium);

    const createData: Prisma.EntitlementCreateInput = {
      name: data.name || undefined,
      startsAt: startDate,
      endsAt: endDate,
      hasPremiumFeatures,
      features: {
        create: data.features.map((featureId) => ({ featureId })),
      },
    };

    return this.entitlementRepository.create(createData);
  }

  async updateEntitlement(
    id: string,
    data: {
      name?: string;
      startsAt?: string;
      endsAt?: string;
      features?: string[];
    }
  ) {
    // Check if entitlement exists
    const exists = await this.entitlementRepository.exists(id);
    if (!exists) {
      throw new NotFoundError('Entitlement not found');
    }

    const updateData: Prisma.EntitlementUpdateInput = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.startsAt !== undefined) {
      const startDate = new Date(data.startsAt);
      if (isNaN(startDate.getTime())) {
        throw new BadRequestError('Invalid startsAt date format');
      }
      updateData.startsAt = startDate;
    }
    if (data.endsAt !== undefined) {
      const endDate = new Date(data.endsAt);
      if (isNaN(endDate.getTime())) {
        throw new BadRequestError('Invalid endsAt date format');
      }
      updateData.endsAt = endDate;
    }
    if (data.features !== undefined) {
      if (!Array.isArray(data.features)) {
        throw new BadRequestError('Features must be an array');
      }

      // Check if all features exist and determine if any are premium
      const features = await Promise.all(
        data.features.map(async (featureId) => {
          const feature = await this.entitlementRepository.findFeatureById(featureId);
          if (!feature) {
            throw new NotFoundError(`Feature '${featureId}' not found`);
          }
          return feature;
        })
      );

      const hasPremiumFeatures = features.some((f) => f.isPremium);
      updateData.hasPremiumFeatures = hasPremiumFeatures;

      // Replace all features (delete existing and create new)
      updateData.features = {
        deleteMany: {},
        create: data.features.map((featureId) => ({ featureId })),
      };
    }

    // Validate date range if both dates are being updated
    if (updateData.startsAt && updateData.endsAt) {
      const startDate = updateData.startsAt as Date;
      const endDate = updateData.endsAt as Date;
      if (endDate <= startDate) {
        throw new BadRequestError('endsAt must be after startsAt');
      }
    }

    return this.entitlementRepository.update(id, updateData);
  }

  async deleteEntitlement(id: string) {
    const exists = await this.entitlementRepository.exists(id);
    if (!exists) {
      throw new NotFoundError('Entitlement not found');
    }

    return this.entitlementRepository.delete(id);
  }
}
