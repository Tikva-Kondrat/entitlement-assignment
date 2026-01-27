import { UserRepository } from '../repositories';
import { Prisma } from '@prisma/client';
import { BadRequestError, ConflictError, NotFoundError } from '../../../shared';

export class UserService {
  private userRepository: UserRepository;

  constructor(userRepository?: UserRepository) {
    this.userRepository = userRepository || new UserRepository();
  }

  /**
   * Get all users with an additional field `isPremiumUser` indicating
   * this is a NON-PRODUCTION method for admin purposes only.
   */
  async getAllUsers() {
    const users = await this.userRepository.findAll(true);
    const now = new Date();

    return users.map((user) => {
      // Check only active entitlements (not expired)
      const hasActivePremiumEntitlement = user.userEntitlements?.some(
        (ue) => {
          if (!ue.entitlement) return false;
          const entitlement = ue.entitlement;
          const isActive = entitlement.startsAt <= now && entitlement.endsAt > now;
          return isActive && entitlement.hasPremiumFeatures;
        }
      ) ?? false;

      return {
        ...user,
        isPremiumUser: hasActivePremiumEntitlement,
      };
    });
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user
  }

  async createUser(data: { email: string; name: string }) {
    // Validate input
    if (!data.email || !data.name) {
      throw new BadRequestError('Email and name are required');
    }

    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError('Email already exists');
    }

    return this.userRepository.create(data);
  }

  async updateUser(
    id: string,
    data: { email?: string; name?: string }
  ) {
    const updateData: Prisma.UserUpdateInput = {};

    if (data.email !== undefined) updateData.email = data.email;
    if (data.name !== undefined) updateData.name = data.name;

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestError('No fields to update');
    }

    return await this.userRepository.update(id, updateData);
  }

  async deleteUser(id: string) {
    return this.userRepository.delete(id);
  }
}
