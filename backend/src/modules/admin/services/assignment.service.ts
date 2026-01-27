import {AssignmentRepository} from '../repositories';
import {BadRequestError} from '../../../shared';
import {AssignedResult, AssignEntitlementToUsersDto, UnassignedResult, UnassignEntitlementFromUsersDto,} from '../dto';

export class AssignmentService {
  private assignmentRepository: AssignmentRepository;

  constructor(
    assignmentRepository?: AssignmentRepository
  ) {
    this.assignmentRepository = assignmentRepository || new AssignmentRepository();
  }

  async assignEntitlementToUsers(input: AssignEntitlementToUsersDto): Promise<AssignedResult> {
    const {entitlementId, userIds} = input;
    if (!entitlementId || !Array.isArray(userIds) || userIds.length === 0) {
      throw new BadRequestError('entitlementId and non-empty userIds are required');
    }

    const data = userIds.map((userId) => ({
      userId,
      entitlementId,
    }));

    await this.assignmentRepository.assignToUsers(data);
    return {
      assigned: userIds.length,
    }
  }

  async unassignEntitlementFromUsers({
                                       entitlementId,
                                       userIds,
                                     }: UnassignEntitlementFromUsersDto): Promise<UnassignedResult> {
    if (!entitlementId || !Array.isArray(userIds)) {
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
}
