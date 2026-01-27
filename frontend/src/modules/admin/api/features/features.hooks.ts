import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateFeatureDto, FeatureDto } from '@/modules/admin/api/types/dto';
import { createFeature, deleteFeature, getAllFeatures, getFeatureById } from '@/modules/admin/api/features/features.api';

const FEATURES_KEY = ['admin', 'features'] as const;

export function useGetAllFeatures() {
  return useQuery<FeatureDto[]>({
    queryKey: FEATURES_KEY,
    queryFn: () => getAllFeatures(),
  });
}

export function useGetFeatureById(id: string) {
  return useQuery<FeatureDto>({
    queryKey: [...FEATURES_KEY, id],
    queryFn: () => getFeatureById(id),
  });
}

export function useCreateFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateFeatureDto) => createFeature(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: FEATURES_KEY }).then();
    },
  });
}

export function useDeleteFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteFeature(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: FEATURES_KEY }).then();
    },
  });
}
