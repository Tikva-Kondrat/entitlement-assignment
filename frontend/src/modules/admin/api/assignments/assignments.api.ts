import type {
  AssignResultDto,
  UnassignResultDto,
  UserEntitlementDto,
} from '@/modules/admin/api/types/dto';
import { apiClient } from '@/shared/api/apiClient';

const BASE = 'api/admin/assignments';

export const assign = (
  entitlementId: string,
  userIds: string[]
): Promise<AssignResultDto> =>
  apiClient<AssignResultDto>(BASE, {
    method: 'POST',
    body: { entitlementId, userIds },
  });

export const unassign = (
  entitlementId: string,
  userIds: string[]
): Promise<UnassignResultDto> =>
  apiClient<UnassignResultDto>(BASE, {
    method: 'DELETE',
    body: { entitlementId, userIds },
  });

export const getUserEntitlements = (userId: string): Promise<UserEntitlementDto[]> =>
  apiClient<UserEntitlementDto[]>(`${BASE}/user/${userId}`);
