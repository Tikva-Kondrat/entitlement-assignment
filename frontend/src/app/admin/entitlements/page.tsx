'use client';

import { useState } from 'react';
import type { EntitlementDto, EntitlementFeatureDto } from '@/modules/admin/api/types/dto';
import {
  useDeleteEntitlement,
  useGetAllEntitlements,
} from '@/modules/admin/api/entitlements/entitlements.hooks';
import { CreateEntitlement } from '@/modules/admin/ui/entitlement/CreateEntitlement';

function getFeatureIds(
  f?: Array<{
    featureId: string;
    feature?: {
      id: string;
      isPremium: boolean;
    };
  }>
): string[] {
  if (!f?.length) return [];
  return f.map((x) => x.featureId);
}

const formatDate = (dateString: string) => new Date(dateString).toLocaleString();

const isActive = (e: EntitlementDto) => {
  const now = new Date();
  const startsAt = new Date(e.startsAt);
  const endsAt = new Date(e.endsAt);
  return now >= startsAt && now < endsAt;
};

function EntitlementCard({
  entitlement,
  featureIds,
  onEdit,
  onDelete,
}: {
  entitlement: EntitlementDto;
  featureIds: string[];
  onEdit: (entitlement: EntitlementDto) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      className={`rounded-lg border p-6 ${
        isActive(entitlement) ? 'border-sky-200 bg-sky-50' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="flex flex-wrap items-center gap-2 font-semibold">
            {entitlement.name ?? 'Unnamed Entitlement'}
            {isActive(entitlement) && (
              <span className="rounded bg-emerald-500 px-2 py-0.5 text-xs text-white">
                Active
              </span>
            )}
          </h3>
          <p className="mt-2 text-gray-600">
            <strong>Starts:</strong> {formatDate(entitlement.startsAt)}
          </p>
          <p className="mt-1 text-gray-600">
            <strong>Ends:</strong> {formatDate(entitlement.endsAt)}
          </p>
          <div className="mt-2">
            <strong>Features:</strong>
            <div className="mt-1 flex flex-wrap gap-2">
              {featureIds.map((f) => (
                <span
                  key={f}
                  className="rounded bg-gray-200 px-2 py-0.5 text-sm"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => onEdit(entitlement)}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(entitlement.id)}
            className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EntitlementsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingEntitlement, setEditingEntitlement] = useState<EntitlementDto | null>(null);

  const { data: entitlements = [], isLoading, isError, error } = useGetAllEntitlements();
  const remove = useDeleteEntitlement();

  const mutationError = remove.isError ? remove.error : null;
  const displayError = (mutationError as { message?: string })?.message ?? (error as { message?: string })?.message;

  const handleEdit = (entitlement: EntitlementDto) => {
    setEditingEntitlement(entitlement);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this entitlement?')) return;
    remove.mutate(id);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEntitlement(null);
  };

  const handleAddClick = () => {
    setEditingEntitlement(null);
    setShowForm(true);
  };

  if (isLoading) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Entitlements Management</h1>
        {!showForm && (
          <button
            type="button"
            onClick={handleAddClick}
            className="rounded bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
          >
            + Add Entitlement
          </button>
        )}
      </div>

      {(isError || mutationError) && displayError && (
        <div className="mb-4 rounded bg-red-100 p-4 text-red-700">{displayError}</div>
      )}

      {showForm && (
        <CreateEntitlement
          key={editingEntitlement?.id || 'new'}
          editingEntitlement={editingEntitlement}
          onCancel={handleCancel}
        />
      )}

      <div className="grid gap-4">
        {entitlements.map((entitlement) => {
          const featureIds = getFeatureIds(entitlement.features);
          return (
            <EntitlementCard
              key={entitlement.id}
              entitlement={entitlement}
              featureIds={featureIds}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          );
        })}
      </div>

      {entitlements.length === 0 && !isLoading && (
        <p className="mt-8 text-center text-gray-500">
          No entitlements found. Create your first entitlement!
        </p>
      )}
    </>
  );
}
