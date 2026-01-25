'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { EntitlementDto, EntitlementFeatureDto } from '@/modules/admin/api/types/dto';
import {
  useCreateEntitlement,
  useDeleteEntitlement,
  useGetAllEntitlements,
  useUpdateEntitlement,
} from '@/modules/admin/api/entitlements/entitlements.hooks';

const FEATURES = ['premium_access', 'offline_mode', 'advanced_analytics'];

function getFeatureIds(f?: string[] | EntitlementFeatureDto[]): string[] {
  if (!f?.length) return [];
  return typeof f[0] === 'string'
    ? (f as string[])
    : (f as EntitlementFeatureDto[]).map((x) => x.featureId);
}

const formatDate = (dateString: string) => new Date(dateString).toLocaleString();

const isActive = (e: EntitlementDto) => {
  const now = new Date();
  const startsAt = new Date(e.startsAt);
  const endsAt = new Date(e.endsAt);
  return now >= startsAt && now < endsAt;
};

export default function EntitlementsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingEntitlement, setEditingEntitlement] = useState<EntitlementDto | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    startsAt: '',
    endsAt: '',
    features: [] as string[],
  });

  const { data: entitlements = [], isLoading, isError, error } = useGetAllEntitlements();
  const create = useCreateEntitlement();
  const update = useUpdateEntitlement();
  const remove = useDeleteEntitlement();

  const mutationError = create.isError ? create.error : update.isError ? update.error : remove.isError ? remove.error : null;
  const mutationPending = create.isPending || update.isPending || remove.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const startsAtISO = new Date(formData.startsAt).toISOString();
    const endsAtISO = new Date(formData.endsAt).toISOString();
    const payload = {
      name: formData.name || undefined,
      startsAt: startsAtISO,
      endsAt: endsAtISO,
      features: formData.features,
    };
    if (editingEntitlement) {
      update.mutate(
        { id: editingEntitlement.id, data: payload },
        {
          onSuccess: () => {
            setShowForm(false);
            setEditingEntitlement(null);
            setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
          },
        }
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          setShowForm(false);
          setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
        },
      });
    }
  };

  const handleEdit = (entitlement: EntitlementDto) => {
    setEditingEntitlement(entitlement);
    const startDate = new Date(entitlement.startsAt).toISOString().slice(0, 16);
    const endDate = new Date(entitlement.endsAt).toISOString().slice(0, 16);
    setFormData({
      name: entitlement.name ?? '',
      startsAt: startDate,
      endsAt: endDate,
      features: getFeatureIds(entitlement.features),
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this entitlement?')) return;
    remove.mutate(id);
  };

  const toggleFeature = (feature: string) => {
    setFormData((p) => ({
      ...p,
      features: p.features.includes(feature)
        ? p.features.filter((f) => f !== feature)
        : [...p.features, feature],
    }));
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEntitlement(null);
    setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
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
          <h1 className="mt-2 text-2xl font-bold">Entitlements Management</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingEntitlement(null);
            setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
            setShowForm(true);
          }}
          className="rounded bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
        >
          + Add Entitlement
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
            {editingEntitlement ? 'Edit Entitlement' : 'Create Entitlement'}
          </h2>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium">Name (optional)</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded border border-gray-300 px-3 py-2"
              disabled={mutationPending}
            />
          </div>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium">Starts At</label>
            <input
              type="datetime-local"
              value={formData.startsAt}
              onChange={(e) => setFormData((p) => ({ ...p, startsAt: e.target.value }))}
              required
              className="w-full rounded border border-gray-300 px-3 py-2"
              disabled={mutationPending}
            />
          </div>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium">Ends At</label>
            <input
              type="datetime-local"
              value={formData.endsAt}
              onChange={(e) => setFormData((p) => ({ ...p, endsAt: e.target.value }))}
              required
              className="w-full rounded border border-gray-300 px-3 py-2"
              disabled={mutationPending}
            />
          </div>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium">Features</label>
            <div className="flex flex-col gap-2">
              {FEATURES.map((feature) => (
                <label key={feature} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.features.includes(feature)}
                    onChange={() => toggleFeature(feature)}
                    disabled={mutationPending}
                    className="rounded"
                  />
                  <span>{feature}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
              disabled={mutationPending}
            >
              {editingEntitlement ? 'Update' : 'Create'}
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
        {entitlements.map((entitlement) => {
          const featureIds = getFeatureIds(entitlement.features);
          return (
            <div
              key={entitlement.id}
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
                  <p className="mt-2 text-sm text-gray-400">
                    Assigned to: {entitlement.userEntitlements?.length ?? 0} user(s)
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(entitlement)}
                    className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entitlement.id)}
                    className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {entitlements.length === 0 && !isLoading && (
        <p className="mt-8 text-center text-gray-500">
          No entitlements found. Create your first entitlement!
        </p>
      )}
    </div>
  );
}
