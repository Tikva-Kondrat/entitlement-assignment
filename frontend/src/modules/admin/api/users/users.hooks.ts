import {useMutation, useQuery, useQueryClient,} from '@tanstack/react-query';
import type {CreateUserDto, UpdateUserDto, UserDto} from '@/modules/admin/api/types/dto';
import {createUser, deleteUser, getAllUsers, getUserById, updateUser,} from '@/modules/admin/api/users/users.api';

export const USERS_KEY = ['admin', 'users'] as const;

export function useGetAllUsers() {
  return useQuery<UserDto[]>({
    queryKey: USERS_KEY,
    queryFn: () => getAllUsers(),
  });
}

export function useGetUserById(id: string) {
  return useQuery<UserDto>({
    queryKey: [...USERS_KEY, id],
    queryFn: () => getUserById(id)
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserDto) => createUser(data),
    onSuccess: () => {
      qc.invalidateQueries({queryKey: USERS_KEY}).then();
    },
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserDto }) =>
      updateUser(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({queryKey: USERS_KEY}).then();
      qc.invalidateQueries({queryKey: [...USERS_KEY, id]}).then();
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      qc.invalidateQueries({queryKey: USERS_KEY}).then();
    },
  });
}
