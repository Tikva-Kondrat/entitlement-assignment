import {FeatureRepository} from '../repositories';
import {BadRequestError, ConflictError, NotFoundError} from '../../../shared';

export class FeatureService {
  private featureRepository: FeatureRepository;

  constructor(featureRepository?: FeatureRepository) {
    this.featureRepository = featureRepository || new FeatureRepository();
  }

  async getAllFeatures() {
    return this.featureRepository.findAll();
  }

  async getFeatureById(id: string) {
    const feature = await this.featureRepository.findById(id);
    if (!feature) {
      throw new NotFoundError('Feature not found');
    }
    return feature;
  }

  async createFeature(data: { id: string; isPremium?: boolean }) {
    // Validate input
    if (!data.id || data.id.trim() === '') {
      throw new BadRequestError('Feature ID is required');
    }

    // Validate ID format (should be lowercase with underscores)
    if (!/^[a-z0-9_]+$/.test(data.id)) {
      throw new BadRequestError('Feature ID must contain only lowercase letters, numbers, and underscores');
    }

    // Check if feature already exists
    const existingFeature = await this.featureRepository.exists(data.id);
    if (existingFeature) {
      throw new ConflictError('Feature with this ID already exists');
    }
    return await this.featureRepository.create({
      id: data.id,
      isPremium: data.isPremium ?? false,
    });
  }

  async deleteFeature(id: string) {
    const feature = await this.featureRepository.findById(id);
    if (!feature) {
      throw new NotFoundError('Feature not found');
    }

    // Check if feature is used in entitlements
    if (feature.entitlements && feature.entitlements.length > 0) {
      throw new BadRequestError('Cannot delete feature that is used in entitlements');
    }
    return await this.featureRepository.delete(id);
  }
}
