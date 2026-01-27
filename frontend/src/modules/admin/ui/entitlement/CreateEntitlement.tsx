'use client';

import { useState, useEffect } from 'react';
import type { EntitlementDto } from '@/modules/admin/api/types/dto';
import {
  useCreateEntitlement,
  useUpdateEntitlement,
} from '@/modules/admin/api/entitlements/entitlements.hooks';
import { useGetAllFeatures } from '@/modules/admin/api/features/features.hooks';

type FeatureLink = { featureId: string };

function getFeatureIds(f?: string[] | FeatureLink[]): string[] {
  if (!f?.length) return [];
  return typeof f[0] === 'string'
    ? (f as string[])
    : (f as FeatureLink[]).map((x) => x.featureId);
}

interface CreateEntitlementProps {
  editingEntitlement?: EntitlementDto | null;
  onCancel: () => void;
  onSuccess?: () => void;
}

export function CreateEntitlement({ editingEntitlement, onCancel, onSuccess }: CreateEntitlementProps) {
  const [formData, setFormData] = useState({
    name: '',
    startsAt: '',
    endsAt: '',
    features: [] as string[],
  });

  const { data: features = [] } = useGetAllFeatures();
  const create = useCreateEntitlement();
  const update = useUpdateEntitlement();

  const mutationPending = create.isPending || update.isPending;
  const mutationError = create.isError ? create.error : update.isError ? update.error : null;

  // Initialize form when editing
  useEffect(() => {
    if (editingEntitlement) {
      const startDate = new Date(editingEntitlement.startsAt).toISOString().slice(0, 16);
      const endDate = new Date(editingEntitlement.endsAt).toISOString().slice(0, 16);
      setFormData({
        name: editingEntitlement.name ?? '',
        startsAt: startDate,
        endsAt: endDate,
        features: getFeatureIds(editingEntitlement.features),
      });
    } else {
      setFormData({ name: '', startsAt: '', endsAt: '', features: [] });
    }
  }, [editingEntitlement]);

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
            onSuccess?.();
            onCancel();
          },
        }
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          onSuccess?.();
          onCancel();
        },
      });
    }
  };

  const toggleFeature = (feature: string) => {
    setFormData((p) => ({
      ...p,
      features: p.features.includes(feature)
        ? p.features.filter((f) => f !== feature)
        : [...p.features, feature],
    }));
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
          {features.length > 0 ? (
            <div className="flex flex-col gap-2">
              {features.map((feature) => (
                <label key={feature.id} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.features.includes(feature.id)}
                    onChange={() => toggleFeature(feature.id)}
                    disabled={mutationPending}
                    className="rounded"
                  />
                  <span className="flex items-center gap-2">
                    {feature.id}
                    {feature.isPremium && (
                      <span className="rounded bg-amber-500 px-2 py-0.5 text-xs text-white">
                        Premium
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No features available. Create features first.</p>
          )}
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
