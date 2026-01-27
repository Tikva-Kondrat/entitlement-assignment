import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UserEntitlementDto } from '@/modules/admin/api/types/dto';
import {
  assign as assignApi,
  getUserEntitlements,
  unassign as unassignApi,
} from '@/modules/admin/api/assignments/assignments.api';
import {ENTITLEMENTS_KEY} from "@/modules/admin/api/entitlements/entitlements.hooks";

const ASSIGNMENTS_KEY = ['admin', 'assignments'] as const;
const USERS_KEY = ['admin', 'users'] as const;

export function useGetUserEntitlements(userId: string) {
  return useQuery<UserEntitlementDto[]>({
    queryKey: [...ASSIGNMENTS_KEY, 'user', userId],
    queryFn: () => getUserEntitlements(userId),
  });
}

export function useAssign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      entitlementId,
      userIds,
    }: { entitlementId: string; userIds: string[] }) =>
      assignApi(entitlementId, userIds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ASSIGNMENTS_KEY }).then();
   //   qc.invalidateQueries({ queryKey: USERS_KEY }).then();
      qc.invalidateQueries({ queryKey: ENTITLEMENTS_KEY }).then();
    },
  });
}

export function useUnassign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      entitlementId,
      userIds,
    }: { entitlementId: string; userIds: string[] }) =>
      unassignApi(entitlementId, userIds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ASSIGNMENTS_KEY }).then();
      qc.invalidateQueries({ queryKey: USERS_KEY }).then();
     // qc.invalidateQueries({ queryKey: ENTITLEMENTS_KEY }).then();
    },
  });
}
