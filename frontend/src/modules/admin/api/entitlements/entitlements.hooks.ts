import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  CreateEntitlementDto,
  EntitlementDto,
  UpdateEntitlementDto,
  UserDto,
} from '@/modules/admin/api/types/dto';
import {
  createEntitlement,
  deleteEntitlement,
  getAllEntitlements,
  getEntitlementById,
  getEntitlementUsers,
  updateEntitlement,
} from '@/modules/admin/api/entitlements/entitlements.api';

const ENTITLEMENTS_KEY = ['admin', 'entitlements'] as const;

export function useGetAllEntitlements() {
  return useQuery<EntitlementDto[]>({
    queryKey: ENTITLEMENTS_KEY,
    queryFn: () => getAllEntitlements(),
  });
}

export function useGetEntitlementById(id: string) {
  return useQuery<EntitlementDto>({
    queryKey: [...ENTITLEMENTS_KEY, id],
    queryFn: () => getEntitlementById(id),
  });
}

export function useCreateEntitlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateEntitlementDto) => createEntitlement(data),
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ENTITLEMENTS_KEY}).then();
    },
  });
}

export function useUpdateEntitlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEntitlementDto }) =>
      updateEntitlement(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ENTITLEMENTS_KEY }).then();
      qc.invalidateQueries({ queryKey: [...ENTITLEMENTS_KEY, id] }).then();
    },
  });
}

export function useDeleteEntitlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteEntitlement(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ENTITLEMENTS_KEY }).then();
    },
  });
}

export function useGetEntitlementUsers(id: string) {
  return useQuery<UserDto[]>({
    queryKey: [...ENTITLEMENTS_KEY, id, 'users'],
    queryFn: () => getEntitlementUsers(id),
    enabled: !!id,
  });
}
