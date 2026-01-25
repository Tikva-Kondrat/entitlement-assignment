import type {
  CreateUserDto,
  UpdateUserDto,
  UserDto,
} from '@/modules/admin/api/types/dto';
import { apiClient } from '@/shared/api/apiClient';

const BASE = 'api/admin/users';

export const getAllUsers = (): Promise<UserDto[]> =>
  apiClient<UserDto[]>(BASE);

export const getUserById = (id: string): Promise<UserDto> =>
  apiClient<UserDto>(`${BASE}/${id}`);

export const createUser = (data: CreateUserDto): Promise<UserDto> =>
  apiClient<UserDto>(BASE, { method: 'POST', body: data });

export const updateUser = (id: string, data: UpdateUserDto): Promise<UserDto> =>
  apiClient<UserDto>(`${BASE}/${id}`, { method: 'PATCH', body: data });

export const deleteUser = (id: string): Promise<void> =>
  apiClient<void>(`${BASE}/${id}`, { method: 'DELETE' });
