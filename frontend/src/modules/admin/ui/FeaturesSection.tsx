'use client';

import {useState} from 'react';
import {useCreateFeature, useDeleteFeature, useGetAllFeatures,} from '@/modules/admin/api/features/features.hooks';

export default function FeaturesPage() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id: '', isPremium: false });

  const { data: features = [], isLoading, isError, error } = useGetAllFeatures();
  const create = useCreateFeature();
  const remove = useDeleteFeature();

  const mutationError = create.isError ? create.error : remove.isError ? remove.error : null;
  const mutationPending = create.isPending || remove.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate(formData, {
      onSuccess: () => {
        setShowForm(false);
        setFormData({ id: '', isPremium: false });
      },
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this feature?')) return;
    remove.mutate(id);
  };

  const handleCancel = () => {
    setShowForm(false);
    setFormData({ id: '', isPremium: false });
  };

  const displayError = (mutationError as { message?: string })?.message ?? (error as { message?: string })?.message;

  if (isLoading) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Features Management</h1>
        {!showForm && (
          <button
            type="button"
            onClick={() => {
              setFormData({ id: '', isPremium: false });
              setShowForm(true);
            }}
            className="rounded bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
          >
            + Add Feature
          </button>
        )}
      </div>

      {(isError || mutationError) && displayError && (
        <div className="mb-4 rounded bg-red-100 p-4 text-red-700">{displayError}</div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-lg border border-gray-200 bg-gray-50 p-6"
        >
          <h2 className="mb-4 text-lg font-semibold">Create Feature</h2>
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium">Feature ID</label>
            <input
              type="text"
              value={formData.id}
              onChange={(e) => setFormData((p) => ({ ...p, id: e.target.value }))}
              required
              placeholder="e.g., offline_mode"
              className="w-full rounded border border-gray-300 px-3 py-2"
              disabled={mutationPending}
            />
            <p className="mt-1 text-xs text-gray-500">
              Use lowercase letters, numbers, and underscores only
            </p>
          </div>
          <div className="mb-4">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isPremium}
                onChange={(e) => setFormData((p) => ({ ...p, isPremium: e.target.checked }))}
                disabled={mutationPending}
                className="rounded"
              />
              <span className="text-sm font-medium">Premium Feature</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
              disabled={mutationPending}
            >
              Create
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
        {features.map((feature) => {
          const usageCount = feature.entitlements?.length ?? 0;
          return (
            <div
              key={feature.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-6"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{feature.id}</h3>
                  {feature.isPremium && (
                    <span className="rounded bg-amber-500 px-2 py-0.5 text-xs text-white">
                      Premium
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  Used in {usageCount} entitlement(s)
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(feature.id)}
                className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                disabled={usageCount > 0}
                title={usageCount > 0 ? 'Cannot delete feature that is used in entitlements' : ''}
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>

      {features.length === 0 && !isLoading && (
        <p className="mt-8 text-center text-gray-500">No features found. Create your first feature!</p>
      )}
    </>
  );
}
