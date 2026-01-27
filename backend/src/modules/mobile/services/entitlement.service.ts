import { MobileEntitlementRepository, UserWithActiveEntitlements } from '../repositories/entitlement.repository';
import { NotFoundError, NullableString, UserTier, USER_TIERS } from '../../../shared';

export interface EffectiveEntitlement {
  userId: string;
  tier: UserTier;
  features: string[];
  /**
   * Start date of the earliest active entitlement (ISO 8601)
   * null if user has no active entitlements
   * 
   * Note: This represents the earliest start date among all active entitlements.
   * If entitlements have different end dates, endAt will be the latest end date,
   * meaning the effective entitlement period may extend beyond when some
   * individual entitlements expire. The features list is the union of all
   * active entitlements at the time of the request.
   */
  startAt: NullableString; // ISO 8601
  /**
   * End date of the latest active entitlement (ISO 8601)
   * null if user has no active entitlements
   * 
   * Note: This represents the latest end date among all active entitlements.
   * After this date, the user's feature set may change as entitlements expire.
   * The features list is the union of all active entitlements at the time
   * of the request, not a guarantee of features until endAt.
   */
  endAt: NullableString; // ISO 8601
  computedAt: string; // ISO 8601
}

export class MobileEntitlementService {
  private repository: MobileEntitlementRepository;

  constructor(repository?: MobileEntitlementRepository) {
    this.repository = repository || new MobileEntitlementRepository();
  }

  /**
   * Get effective entitlements for a user
   * Computes the union of all active entitlements (direct + group-based)
   * Optimized to use single database query instead of 3-4 separate queries
   */
  async getEffectiveEntitlements(userId: string): Promise<EffectiveEntitlement> {
    const now = new Date();
    
    // Single optimized query that gets user + all active entitlements
    const user = await this.repository.findUserWithActiveEntitlements(userId, now);
    
    // User not found
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Extract and combine entitlements from raw database result
    const activeEntitlements = this.extractAndDeduplicateEntitlements(user);

    // If no active entitlements, return free tier with null dates
    // This clearly indicates that there are no active entitlements
    if (activeEntitlements.length === 0) {
      return {
        userId,
        tier: USER_TIERS.FREE,
        features: [],
        startAt: null,
        endAt: null,
        computedAt: now.toISOString(),
      };
    }

    // Collect all features, determine tier, and calculate date ranges in a single pass
    const { featureSet, hasPremiumFeatures, minStartAt, maxEndAt } = activeEntitlements.reduce(
      (acc, entitlement) => {
        // Check if entitlement has premium features flag
        if (entitlement.hasPremiumFeatures) {
          acc.hasPremiumFeatures = true;
        }

        // Collect features
        for (const entitlementFeature of entitlement.features) {
          acc.featureSet.add(entitlementFeature.featureId);
          // Also check if feature itself is premium
          if (entitlementFeature.feature.isPremium) {
            acc.hasPremiumFeatures = true;
          }
        }

        // Track min startAt and max endAt
        const startsAtTime = entitlement.startsAt.getTime();
        const endsAtTime = entitlement.endsAt.getTime();
        if (acc.minStartAt === null || startsAtTime < acc.minStartAt) {
          acc.minStartAt = startsAtTime;
        }
        if (acc.maxEndAt === null || endsAtTime > acc.maxEndAt) {
          acc.maxEndAt = endsAtTime;
        }

        return acc;
      },
      {
        featureSet: new Set<string>(),
        hasPremiumFeatures: false,
        minStartAt: null as number | null,
        maxEndAt: null as number | null,
      }
    );

    // Determine tier
    const tier = hasPremiumFeatures ? USER_TIERS.PREMIUM : USER_TIERS.FREE;

    // Calculate startAt (earliest startsAt) and endAt (latest endsAt)
    const startAt = minStartAt !== null ? new Date(minStartAt) : null;
    const endAt = maxEndAt !== null ? new Date(maxEndAt) : null;

    return {
      userId,
      tier,
      features: Array.from(featureSet).sort(),
      startAt: startAt?.toISOString() ?? null,
      endAt: endAt?.toISOString() ?? null,
      computedAt: now.toISOString(),
    };
  }

  /**
   * Extract entitlements from user data structure and deduplicate by entitlement ID
   * Handles both direct entitlements and group-based entitlements
   * Uses reduce to avoid creating intermediate arrays
   */
  private extractAndDeduplicateEntitlements(user: UserWithActiveEntitlements) {
    // Process direct entitlements using reduce
    let entitlementMap = user.userEntitlements.reduce(
      (map, ue) => {
        map.set(ue.entitlement.id, ue.entitlement);
        return map;
      },
      new Map<string, typeof user.userEntitlements[number]['entitlement']>()
    );

    // Process group-based entitlements using reduce, updating the same map
    entitlementMap = user.groupMembers.reduce((map, gm) => {
      return gm.group.entitlements.reduce((innerMap, ge) => {
        innerMap.set(ge.entitlement.id, ge.entitlement);
        return innerMap;
      }, map);
    }, entitlementMap);

    return Array.from(entitlementMap.values());
  }
}
