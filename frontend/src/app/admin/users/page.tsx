'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { UserDto } from '@/modules/admin/api/types/dto';
import {
  useCreateUser,
  useDeleteUser,
  useGetAllUsers,
  useUpdateUser,
} from '@/modules/admin/api/users/users.hooks';

export default function UsersPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [formData, setFormData] = useState({ email: '', name: '' });

  const { data, isLoading, isError, error } = useGetAllUsers();
  const users = Array.isArray(data) ? data : [];
  const create = useCreateUser();
  const update = useUpdateUser();
  const remove = useDeleteUser();

  const mutationError = create.isError ? create.error : update.isError ? update.error : remove.isError ? remove.error : null;
  const mutationPending = create.isPending || update.isPending || remove.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      update.mutate(
        { id: editingUser.id, data: formData },
        {
          onSuccess: () => {
            setShowForm(false);
            setEditingUser(null);
            setFormData({ email: '', name: '' });
          },
        }
      );
    } else {
      create.mutate(formData, {
        onSuccess: () => {
          setShowForm(false);
          setFormData({ email: '', name: '' });
        },
      });
    }
  };

  const handleEdit = (user: UserDto) => {
    setEditingUser(user);
    setFormData({ email: user.email, name: user.name });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    remove.mutate(id);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingUser(null);
    setFormData({ email: '', name: '' });
  };

  const displayError = (mutationError as { message?: string })?.message ?? (error as { message?: string })?.message;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="mr-4 text-blue-600 no-underline hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold">Users Management</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setFormData({ email: '', name: '' });
            setShowForm(true);
          }}
          className="rounded bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
        >
          + Add User
        </button>
      </div>

      {(isError || mutationError) && displayError && (
        <div className="mb-4 rounded bg-red-100 p-4 text-red-700">{displayError}</div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-lg border border-gray-200 bg-gray-50 p-6"
        >
          <h2 className="mb-4 text-lg font-semibold">
            {editingUser ? 'Edit User' : 'Create User'}
          </h2>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              required
              className="w-full rounded border border-gray-300 px-3 py-2"
              disabled={mutationPending}
            />
          </div>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              required
              className="w-full rounded border border-gray-300 px-3 py-2"
              disabled={mutationPending}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
              disabled={mutationPending}
            >
              {editingUser ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded bg-gray-500 px-4 py-2 text-white disabled:opacity-60"
              disabled={mutationPending}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-6"
          >
            <div>
              <h3 className="font-semibold">{user.name}</h3>
              <p className="mt-1 text-gray-600">{user.email}</p>
              <p className="mt-1 text-sm text-gray-400">
                Entitlements: {user.userEntitlements?.length ?? 0}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(user)}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(user.id)}
                className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && !isLoading && (
        <p className="mt-8 text-center text-gray-500">No users found. Create your first user!</p>
      )}
    </div>
  );
}
