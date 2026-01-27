'use client';

import {useState, useEffect, FormEvent} from 'react';
import type { UserDto, EntitlementDto } from '@/modules/admin/api/types/dto';
import { useGetAllUsers } from '@/modules/admin/api/users/users.hooks';
import { useGetAllEntitlements, useGetEntitlementUsers } from '@/modules/admin/api/entitlements/entitlements.hooks';
import { useAssign, useUnassign } from '@/modules/admin/api/assignments/assignments.hooks';

export default function AssignmentsPage() {
  const [viewMode, setViewMode] = useState<'assign' | 'unassign'>('assign');
  const [selectedEntitlement, setSelectedEntitlement] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data: users = [], isLoading: usersLoading } = useGetAllUsers();
  const { data: entitlements = [], isLoading: entitlementsLoading } = useGetAllEntitlements();
  const assign = useAssign();
  const unassign = useUnassign();

  const isLoading = usersLoading || entitlementsLoading;
  const mutationError = assign.isError ? assign.error : unassign.isError ? unassign.error : null;
  const mutationPending = assign.isPending || unassign.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    if (!selectedEntitlement || selectedUsers.length === 0) return;

    if (viewMode === 'assign') {
      assign.mutate(
        { entitlementId: selectedEntitlement, userIds: selectedUsers },
        {
          onSuccess: (res) => {
            setSuccessMessage(`Assigned to ${res.assigned} user(s)`);
            setSelectedEntitlement('');
            setSelectedUsers([]);
          },
        }
      );
    } else {
      unassign.mutate(
        { entitlementId: selectedEntitlement, userIds: selectedUsers },
        {
          onSuccess: (res) => {
            setSuccessMessage(`Unassigned from ${res.unassigned} user(s)`);
            setSelectedEntitlement('');
            setSelectedUsers([]);
          },
        }
      );
    }
  };

  const toggleUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const switchView = (mode: 'assign' | 'unassign') => {
    setViewMode(mode);
    setSelectedUsers([]);
    setSuccessMessage(null);
    // Selection will be updated by useEffect when entitlement users load
  };

  const {
    data: selectedEntitlementUsersData,
    isLoading: isLoadingEntitlementUsers,
  } = useGetEntitlementUsers(selectedEntitlement);
  const selectedEntitlementUsers = selectedEntitlementUsersData ?? [];

  const onEntitlementChange = (entitlementId: string) => {
    setSelectedEntitlement(entitlementId);
    if (viewMode === 'unassign' && entitlementId) {
      // Will be updated when selectedEntitlementUsers loads
    } else {
      setSelectedUsers([]);
    }
  };

  // Update selected users when entitlement users load
  useEffect(() => {
    // Nothing to sync if no entitlement is selected
    if (!selectedEntitlement) {
      setSelectedUsers([]);
      return;
    }

    if (!selectedEntitlementUsersData || selectedEntitlementUsersData.length === 0) {
      // No users for this entitlement – clear selection
      setSelectedUsers([]);
      return;
    }

    const userIds = selectedEntitlementUsersData.map((u) => u.id);

    if (viewMode === 'unassign') {
      // In unassign mode, pre-select users who have the entitlement
      setSelectedUsers(userIds);
    } else if (viewMode === 'assign') {
      // In assign mode, pre-select users who already have the entitlement (for visual indication)
      // They will be disabled but checked to show they already have it
      setSelectedUsers(userIds);
    }
  }, [viewMode, selectedEntitlement, selectedEntitlementUsersData]);

  const assignedIds = selectedEntitlementUsers.map((u) => u.id);
  const displayError = (mutationError as { message?: string })?.message;

  if (isLoading) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <>
      <h1 className="mb-8 text-2xl font-bold">Assignments Management</h1>

      <div className="mt-3 flex gap-4">
        <button
          type="button"
          onClick={() => switchView('assign')}
          className={`rounded px-6 py-3 transition mt-2 ${
            viewMode === 'assign'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Assign Entitlement
        </button>
        <button
          type="button"
          onClick={() => switchView('unassign')}
          className={`rounded px-6 py-3 transition ${
            viewMode === 'unassign'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Unassign Entitlement
        </button>
      </div>

      {mutationError && displayError && (
        <div className="mb-4 rounded bg-red-100 p-4 text-red-700">{displayError}</div>
      )}
      {successMessage && (
        <div className="mb-4 rounded bg-green-100 p-4 text-green-800">{successMessage}</div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-lg border border-gray-200 bg-gray-50 p-6"
      >
        <h2 className="mb-6 text-lg font-semibold">
          {viewMode === 'assign' ? 'Assign Entitlement to UsersPage' : 'Unassign Entitlement from UsersPage'}
        </h2>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-bold">Select Entitlement</label>
          <select
            value={selectedEntitlement}
            onChange={(e) => onEntitlementChange(e.target.value)}
            required
            className="w-full rounded border border-gray-300 px-3 py-2"
          >
            <option value="">-- Select Entitlement --</option>
            {entitlements.map((e) => (
              <EntitlementOption key={e.id} entitlement={e} />
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-bold">Select Users</label>
          {isLoadingEntitlementUsers && selectedEntitlement && (
            <p className="mb-2 text-sm text-gray-500">Loading users for selected entitlement...</p>
          )}
          <div className="max-h-[300px] overflow-y-auto rounded border border-gray-200 bg-white p-4">
            {users.map((user: UserDto) => {
              const isAssigned = assignedIds.includes(user.id);
              const isDisabled =
                (viewMode === 'unassign' && !isAssigned) || (viewMode === 'assign' && isAssigned);
              // In assign mode, users with entitlement should be checked (pre-selected) but disabled
              // In unassign mode, users with entitlement should be checked and enabled
              const isChecked = selectedUsers.includes(user.id) || (viewMode === 'assign' && isAssigned);
              return (
                <label
                  key={user.id}
                  className={`flex cursor-pointer items-center gap-2 px-2 py-1 ${
                    isDisabled ? 'cursor-not-allowed opacity-50' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => !isDisabled && toggleUser(user.id)}
                    disabled={isDisabled}
                    className="rounded"
                  />
                  <span>
                    {user.name} ({user.email})
                    {isAssigned && viewMode === 'assign' && (
                      <span className="ml-2 text-sm text-gray-400">(already assigned)</span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
          {selectedUsers.length > 0 && (
            <p className="mt-2 text-sm text-gray-600">{selectedUsers.length} user(s) selected</p>
          )}
        </div>

        <button
          type="submit"
          className={`rounded px-6 py-3 text-white transition disabled:opacity-60 ${
            viewMode === 'assign' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700'
          }`}
          disabled={mutationPending}
        >
          {viewMode === 'assign' ? 'Assign' : 'Unassign'}
        </button>
      </form>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Current Assignments Overview</h2>
        <div className="grid gap-4">
          {entitlements.map((entitlement) => (
            <EntitlementUsersCard key={entitlement.id} entitlement={entitlement} />
          ))}
        </div>
      </div>
    </>
  );
}

function EntitlementOption({ entitlement }: { entitlement: EntitlementDto }) {
  const userCount = entitlement._count?.userEntitlements ?? 0;
  return (
    <option value={entitlement.id}>
      {entitlement.name ?? 'Unnamed'} ({userCount} users)
    </option>
  );
}

function EntitlementUsersCard({
                                entitlement,
                              }: {
  entitlement: EntitlementDto;
}) {
  const userCount = entitlement._count?.userEntitlements ?? 0;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="mb-4 font-semibold">{entitlement.name ?? 'Unnamed Entitlement'}</h3>
      <p className="mb-2 text-gray-600">
        <strong>Assigned to {userCount} user(s)</strong>
      </p>
    </div>
  );
}
