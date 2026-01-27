import {EntitlementDto, EntitlementFeatureDto} from "@/modules/admin/api/types/dto";

export const isActive = (e: EntitlementDto) => {
  const now = new Date();
  const startsAt = new Date(e.startsAt);
  const endsAt = new Date(e.endsAt);
  return now >= startsAt && now < endsAt;
};

export function getFeatureIds(
  f?: EntitlementFeatureDto[]
): string[] {
  if (!f?.length) return [];
  return f.map((x) => x.featureId);
}

export const formatDate = (dateString: string) => new Date(dateString).toLocaleString();