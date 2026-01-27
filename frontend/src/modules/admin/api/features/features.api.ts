import type { FeatureDto, CreateFeatureDto } from '@/modules/admin/api/types/dto';
import { apiClient } from '@/shared/api/apiClient';

const BASE = 'api/admin/features';

export const getAllFeatures = (): Promise<FeatureDto[]> =>
  apiClient<FeatureDto[]>(BASE);

export const getFeatureById = (id: string): Promise<FeatureDto> =>
  apiClient<FeatureDto>(`${BASE}/${id}`);

export const createFeature = (data: CreateFeatureDto): Promise<FeatureDto> =>
  apiClient<FeatureDto>(BASE, { method: 'POST', body: data });

export const deleteFeature = (id: string): Promise<void> =>
  apiClient<void>(`${BASE}/${id}`, { method: 'DELETE' });
