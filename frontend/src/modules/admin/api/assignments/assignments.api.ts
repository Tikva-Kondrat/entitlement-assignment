import type {
  AssignResultDto,
  UnassignResultDto,
  UserEntitlementDto,
} from '@/modules/admin/api/types/dto';
import { apiClient } from '@/shared/api/apiClient';
import {useQueryClient} from "@tanstack/react-query";
import {ENTITLEMENTS_KEY} from "@/modules/admin/api/entitlements/entitlements.hooks";

const BASE = 'api/admin/assignments';

export const assign = (
  entitlementId: string,
  userIds: string[]
): Promise<AssignResultDto> =>
  apiClient<AssignResultDto>(BASE, {
    method: 'POST',
    body: { entitlementId, userIds },
    onSuccess: async () => {
      const qc = useQueryClient();
      qc.invalidateQueries({queryKey: ENTITLEMENTS_KEY}).then()
    }
  },);

export const unassign = (
  entitlementId: string,
  userIds: string[]
): Promise<UnassignResultDto> =>
  apiClient<UnassignResultDto>(BASE, {
    method: 'DELETE',
    body: { entitlementId, userIds },
    onSuccess: async () => {
      const qc = useQueryClient();
      qc.invalidateQueries({queryKey: ENTITLEMENTS_KEY}).then()
    }
  });

export const getUserEntitlements = (userId: string): Promise<UserEntitlementDto[]> =>
  apiClient<UserEntitlementDto[]>(`${BASE}/user/${userId}`);
