import { AssignmentRepository } from '../repositories';
import { UserRepository } from '../repositories';
import { EntitlementRepository } from '../repositories';
import { NotFoundError, BadRequestError } from '../../../shared';

export class AssignmentService {
  private assignmentRepository: AssignmentRepository;
  private userRepository: UserRepository;
  private entitlementRepository: EntitlementRepository;

  constructor(
    assignmentRepository?: AssignmentRepository,
    userRepository?: UserRepository,
    entitlementRepository?: EntitlementRepository
  ) {
    this.assignmentRepository = assignmentRepository || new AssignmentRepository();
    this.userRepository = userRepository || new UserRepository();
    this.entitlementRepository = entitlementRepository || new EntitlementRepository();
  }

  async assignEntitlementToUsers(entitlementId: string, userIds: string[]) {
    // Validate input
    if (!entitlementId || !userIds || !Array.isArray(userIds)) {
      throw new BadRequestError('entitlementId and userIds (array) are required');
    }

    if (userIds.length === 0) {
      throw new BadRequestError('At least one userId is required');
    }

    // Verify entitlement exists
    const entitlement = await this.entitlementRepository.exists(entitlementId);
    if (!entitlement) {
      throw new NotFoundError('Entitlement not found');
    }

    // Verify all users exist
    const userChecks = await Promise.all(
      userIds.map((userId) => this.userRepository.exists(userId))
    );
    const allUsersExist = userChecks.every((exists) => exists);
    if (!allUsersExist) {
      throw new NotFoundError('One or more users not found');
    }

    // Create assignments (skip duplicates)
    const assignments = await Promise.allSettled(
      userIds.map((userId) =>
        this.assignmentRepository.create({
          user: { connect: { id: userId } },
          entitlement: { connect: { id: entitlementId } },
        })
      )
    );

    const successful = assignments.filter((a) => a.status === 'fulfilled').length;
    const failed = assignments.filter((a) => a.status === 'rejected').length;

    return {
      assigned: successful,
      failed,
      total: userIds.length,
    };
  }

  async unassignEntitlementFromUsers(entitlementId: string, userIds: string[]) {
    // Validate input
    if (!entitlementId || !userIds || !Array.isArray(userIds)) {
      throw new BadRequestError('entitlementId and userIds (array) are required');
    }

    if (userIds.length === 0) {
      throw new BadRequestError('At least one userId is required');
    }

    const result = await this.assignmentRepository.delete(entitlementId, userIds);
    return {
      unassigned: result.count,
    };
  }

  async getUserEntitlements(userId: string) {
    return this.assignmentRepository.findByUserId(userId);
  }

  async getEntitlementUsers(entitlementId: string) {
    return this.assignmentRepository.findByEntitlementId(entitlementId);
  }
}
