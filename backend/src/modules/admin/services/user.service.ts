import { UserRepository } from '../repositories';
import { Prisma } from '@prisma/client';
import { BadRequestError, ConflictError, NotFoundError } from '../../../shared';

export class UserService {
  private userRepository: UserRepository;

  constructor(userRepository?: UserRepository) {
    this.userRepository = userRepository || new UserRepository();
  }

  async getAllUsers() {
    const users = await this.userRepository.findAll(true);

    return users.map((user) => ({
      ...user,
      isPremiumUser:
        user.userEntitlements?.some(
          (ue) => ue.entitlement && ue.entitlement.hasPremiumFeatures
        ) ?? false,
    }));
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return {
      ...user,
      // isPremiumUser:
      //   user.userEntitlements?.some(
      //     (ue) => ue.entitlement && ue.entitlement.hasPremiumFeatures
      //   ) ?? false,
    };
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
