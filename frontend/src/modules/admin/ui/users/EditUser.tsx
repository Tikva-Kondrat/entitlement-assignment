import { useEffect, useState } from 'react';
import type { UserDto } from '@/modules/admin/api/types/dto';
import {
  useCreateUser,
  useUpdateUser,
} from '@/modules/admin/api/users/users.hooks';

interface EditUserProps {
  editingUser: UserDto | null;
  onCancel: () => void;
}

export default function EditUser({ editingUser, onCancel }: EditUserProps) {
  const [formData, setFormData] = useState({ email: '', name: '' });

  const create = useCreateUser();
  const update = useUpdateUser();

  const mutationError = create.isError ? create.error : update.isError ? update.error : null;
  const mutationPending = create.isPending || update.isPending;

  useEffect(() => {
    if (editingUser) {
      setFormData({ email: editingUser.email, name: editingUser.name });
    } else {
      setFormData({ email: '', name: '' });
    }
  }, [editingUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      update.mutate(
        { id: editingUser.id, data: formData },
        {
          onSuccess: () => {
            onCancel();
          },
        }
      );
    } else {
      create.mutate(formData, {
        onSuccess: () => {
          onCancel();
        },
      });
    }
  };

  const displayError = (mutationError as { message?: string })?.message;

  return (
    <>
      {mutationError && displayError && (
        <div className="mb-4 rounded bg-red-100 p-4 text-red-700">{displayError}</div>
      )}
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
            onClick={onCancel}
            className="rounded bg-gray-500 px-4 py-2 text-white disabled:opacity-60"
            disabled={mutationPending}
          >
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}