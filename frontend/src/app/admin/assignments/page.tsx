'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { UserDto, UserEntitlementDto } from '@/modules/admin/api/types/dto';
import { useGetAllUsers } from '@/modules/admin/api/users/users.hooks';
import { useGetAllEntitlements } from '@/modules/admin/api/entitlements/entitlements.hooks';
import { useAssign, useUnassign } from '@/modules/admin/api/assignments/assignments.hooks';

function getAssignedUserIds(
  entitlementId: string,
  entitlements: { id: string; userEntitlements?: UserEntitlementDto[] }[]
): string[] {
  const e = entitlements.find((x) => x.id === entitlementId);
  return e?.userEntitlements?.map((ue) => ue.userId) ?? [];
}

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

  const handleSubmit = (e: React.FormEvent) => {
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
  };

  const onEntitlementChange = (entitlementId: string) => {
    setSelectedEntitlement(entitlementId);
    if (viewMode === 'unassign' && entitlementId) {
      setSelectedUsers(getAssignedUserIds(entitlementId, entitlements));
    } else {
      setSelectedUsers([]);
    }
  };

  const assignedIds = selectedEntitlement
    ? getAssignedUserIds(selectedEntitlement, entitlements)
    : [];
  const displayError = (mutationError as { message?: string })?.message;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <div className="mb-8">
        <Link href="/admin" className="mr-4 text-blue-600 no-underline hover:underline">
          ← Back to Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold">Assignments Management</h1>
      </div>

      <div className="mb-8 flex gap-4">
        <button
          type="button"
          onClick={() => switchView('assign')}
          className={`rounded px-6 py-3 transition ${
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
          {viewMode === 'assign' ? 'Assign Entitlement to Users' : 'Unassign Entitlement from Users'}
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
              <option key={e.id} value={e.id}>
                {e.name ?? 'Unnamed'} ({e.userEntitlements?.length ?? 0} users)
              </option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-bold">Select Users</label>
          <div className="max-h-[300px] overflow-y-auto rounded border border-gray-200 bg-white p-4">
            {users.map((user: UserDto) => {
              const isAssigned = assignedIds.includes(user.id);
              const isDisabled = viewMode === 'unassign' && !isAssigned;
              return (
                <label
                  key={user.id}
                  className={`flex cursor-pointer items-center gap-2 px-2 py-1 ${
                    isDisabled ? 'cursor-not-allowed opacity-50' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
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
          {entitlements.map((entitlement) => {
            const assigned = entitlement.userEntitlements ?? [];
            return (
              <div
                key={entitlement.id}
                className="rounded-lg border border-gray-200 bg-white p-6"
              >
                <h3 className="mb-4 font-semibold">{entitlement.name ?? 'Unnamed Entitlement'}</h3>
                <p className="mb-2 text-gray-600">
                  <strong>Assigned to {assigned.length} user(s):</strong>
                </p>
                {assigned.length > 0 ? (
                  <ul className="list-inside list-disc space-y-1 pl-5">
                    {assigned.map((ue: UserEntitlementDto) => {
                      const u = ue.user ?? users.find((x: UserDto) => x.id === ue.userId);
                      return (
                        <li key={ue.id}>
                          {u ? `${u.name} (${u.email})` : 'Unknown user'}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="italic text-gray-400">No users assigned</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
