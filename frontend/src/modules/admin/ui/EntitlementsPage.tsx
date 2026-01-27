'use client';

import {useState} from 'react';
import type {EntitlementDto} from '@/modules/admin/api/types/dto';
import {useDeleteEntitlement, useGetAllEntitlements,} from '@/modules/admin/api/entitlements/entitlements.hooks';
import {CreateEntitlement} from '@/modules/admin/ui/entitlement/CreateEntitlement';
import EntitlementCard from '@/modules/admin/ui/entitlements/EntitlementCard';
import {getFeatureIds} from "@/modules/admin/utils/entitlement.utils";

export default function EntitlementsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingEntitlement, setEditingEntitlement] = useState<EntitlementDto | null>(null);

  const {data: entitlements = [], isLoading, isError, error} = useGetAllEntitlements();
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
