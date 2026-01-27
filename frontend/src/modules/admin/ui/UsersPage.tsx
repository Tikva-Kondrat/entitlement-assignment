import {useState} from 'react';
import type {UserDto} from '@/modules/admin/api/types/dto';
import {useDeleteUser, useGetAllUsers} from '@/modules/admin/api/users/users.hooks';
import EditUser from '@/modules/admin/ui/users/EditUser';

export default function UsersPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);

  const { data, isLoading, isError, error } = useGetAllUsers();
  const users = Array.isArray(data) ? data : [];
  const remove = useDeleteUser();

  const mutationError = remove.isError ? remove.error : null;

  const handleEdit = (user: UserDto) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    remove.mutate(id);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  const displayError =
    (mutationError as { message?: string })?.message ?? (error as { message?: string })?.message;

  if (isLoading) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Users Management</h1>
        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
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
        <EditUser editingUser={editingUser} onCancel={handleCancel} />
      )}

      <div className="grid gap-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-6"
          >
            <div>
              <h3 className="font-semibold flex items-center gap-2">
                <span>{user.name}</span>
                {user.isPremiumUser && (
                  <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                    Premium
                  </span>
                )}
              </h3>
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
    </>
  );
}
