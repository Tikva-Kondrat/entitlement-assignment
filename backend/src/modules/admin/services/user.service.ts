import { UserRepository } from '../repositories';
import { Prisma } from '.prisma/client/client';
import { NotFoundError, BadRequestError, ConflictError } from '../../../shared';
import { isPrismaError } from '../../../shared';

export class UserService {
  private userRepository: UserRepository;

  constructor(userRepository?: UserRepository) {
    this.userRepository = userRepository || new UserRepository();
  }

  async getAllUsers() {
    return this.userRepository.findAll();
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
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

    try {
      return await this.userRepository.update(id, updateData);
    } catch (error: unknown) {
      if (isPrismaError(error)) {
        if (error.code === 'P2025') {
          throw new NotFoundError('User not found');
        }

        if (error.code === 'P2002') {
          throw new ConflictError('Email already exists');
        }
      }

      throw error;
    }
  }

  async deleteUser(id: string) {
    const exists = await this.userRepository.exists(id);
    if (!exists) {
      throw new NotFoundError('User not found');
    }

    return this.userRepository.delete(id);
  }
}
