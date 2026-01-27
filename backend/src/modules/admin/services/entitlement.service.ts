import {EntitlementRepository} from '../repositories';
import {Prisma} from '@prisma/client';
import {BadRequestError, NotFoundError, validators} from '../../../shared';
import {prisma} from '../../../lib/prisma';
import {CreateEntitlementDto, UpdateEntitlementDto} from '../dto';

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


  async createEntitlement(data: CreateEntitlementDto) {
    // Validate input
    if (!data.startsAt || !data.endsAt || !data.features || !Array.isArray(data.features)) {
      throw new BadRequestError('startsAt, endsAt, and features (array) are required');
    }

    if (!validators.isDate(data.startsAt) || !validators.isDate(data.endsAt)) {
      throw new BadRequestError('Invalid date format. Use ISO 8601 format');
    }

    if (!validators.isValidDateRange(data.startsAt, data.endsAt)) {
      throw new BadRequestError('endsAt must be after startsAt');
    }

    const startDate = new Date(data.startsAt);
    const endDate = new Date(data.endsAt);

    if (data.features.length === 0) {
      throw new BadRequestError('At least one feature is required');
    }

    const createData: Prisma.EntitlementCreateInput = {
      name: data.name || undefined,
      startsAt: startDate,
      endsAt: endDate,
    //  hasPremiumFeatures,
      features: {
        create: data.features.map((featureId) => ({ featureId })),
      },
    };

    return this.entitlementRepository.create(createData);
  }

  async updateEntitlement(
    id: string,
    data: UpdateEntitlementDto
  ) {
    // Check if entitlement exists
    const exists = await this.entitlementRepository.exists(id);
    if (!exists) {
      throw new NotFoundError('Entitlement not found');
    }

    // Get existing entitlement to validate date ranges
    const existing = await this.entitlementRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Entitlement not found');
    }

    const updateData: Prisma.EntitlementUpdateInput = {};

    if (data.name !== undefined) updateData.name = data.name;
    
    // Validate and update dates
    let newStartsAt = existing.startsAt;
    let newEndsAt = existing.endsAt;
    
    if (data.startsAt !== undefined) {
      if (!validators.isDate(data.startsAt)) {
        throw new BadRequestError('Invalid startsAt date format');
      }
      newStartsAt = new Date(data.startsAt);
      updateData.startsAt = newStartsAt;
    }
    if (data.endsAt !== undefined) {
      if (!validators.isDate(data.endsAt)) {
        throw new BadRequestError('Invalid endsAt date format');
      }
      newEndsAt = new Date(data.endsAt);
      updateData.endsAt = newEndsAt;
    }
    
    // Validate date range: endsAt must be after startsAt
    if (!validators.isValidDateRange(newStartsAt.toISOString(), newEndsAt.toISOString())) {
      throw new BadRequestError('endsAt must be after startsAt');
    }
    
    if (data.features !== undefined) {
      if (!Array.isArray(data.features)) {
        throw new BadRequestError('Features must be an array');
      }
      
      // Validate that features array is not empty
      if (data.features.length === 0) {
        throw new BadRequestError('At least one feature is required');
      }

      // Replace all features (delete existing and create new)
      updateData.features = {
        deleteMany: {},
        create: data.features.map((featureId) => ({ featureId })),
      };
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
