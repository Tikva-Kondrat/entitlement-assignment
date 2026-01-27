import type {
  CreateEntitlementDto,
  EntitlementDto,
  UpdateEntitlementDto,
  UserDto,
} from '@/modules/admin/api/types/dto';
import { apiClient } from '@/shared/api/apiClient';

const BASE = 'api/admin/entitlements';

export const getAllEntitlements = (): Promise<EntitlementDto[]> =>
  apiClient<EntitlementDto[]>(BASE);

export const getEntitlementById = (id: string): Promise<EntitlementDto> =>
  apiClient<EntitlementDto>(`${BASE}/${id}`);

export const createEntitlement = (data: CreateEntitlementDto): Promise<EntitlementDto> =>
  apiClient<EntitlementDto>(BASE, { method: 'POST', body: data });

export const updateEntitlement = (
  id: string,
  data: UpdateEntitlementDto
): Promise<EntitlementDto> =>
  apiClient<EntitlementDto>(`${BASE}/${id}`, { method: 'PATCH', body: data });

export const deleteEntitlement = (id: string): Promise<void> =>
  apiClient<void>(`${BASE}/${id}`, { method: 'DELETE' });

export const getEntitlementUsers = (id: string): Promise<UserDto[]> =>
  apiClient<UserDto[]>(`${BASE}/${id}/users`);
