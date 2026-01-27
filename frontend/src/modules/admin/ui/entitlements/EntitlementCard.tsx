'use client';

import type { EntitlementDto } from '@/modules/admin/api/types/dto';
import {formatDate, isActive} from '@/modules/admin/utils/entitlement.utils';

interface EntitlementCardProps {
  entitlement: EntitlementDto;
  featureIds: string[];
  onEdit: (entitlement: EntitlementDto) => void;
  onDelete: (id: string) => void;
}

export default function EntitlementCard({
  entitlement,
  featureIds,
  onEdit,
  onDelete,
}: EntitlementCardProps) {
  const active = isActive(entitlement);

  return (
    <div
      className={`rounded-lg border p-6 ${
        active ? 'border-sky-200 bg-sky-50' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="flex flex-wrap items-center gap-2 font-semibold">
            {entitlement.name ?? 'Unnamed Entitlement'}
            {active && (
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
              {featureIds.map((f, index) => (
                <span
                  key={`${f}-${index}`}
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