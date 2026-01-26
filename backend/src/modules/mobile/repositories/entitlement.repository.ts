import { prisma } from '../../../lib/prisma';
import { Prisma } from '@prisma/client';

/**
 * Type for user with active entitlements query result
 * Uses Prisma utility type to infer the exact structure from select query
 */
export type UserWithActiveEntitlements = Prisma.UserGetPayload<{
  select: {
    id: true;
    userEntitlements: {
      select: {
        entitlement: {
          select: {
            id: true;
            startsAt: true;
            endsAt: true;
            hasPremiumFeatures: true;
            features: {
              select: {
                featureId: true;
                feature: {
                  select: {
                    id: true;
                    isPremium: true;
                  };
                };
              };
            };
          };
        };
      };
    };
    groupMembers: {
      select: {
        group: {
          select: {
            entitlements: {
              select: {
                entitlement: {
                  select: {
                    id: true;
                    startsAt: true;
                    endsAt: true;
                    hasPremiumFeatures: true;
                    features: {
                      select: {
                        featureId: true;
                        feature: {
                          select: {
                            id: true;
                            isPremium: true;
                          };
                        };
                      };
                    };
                  };
                };
              };
            };
          };
        };
      };
    };
  };
}>;

export class MobileEntitlementRepository {
  /**
   * Find user with all active entitlements (direct + group-based) in ONE query
   * Optimized version that reduces database round-trips from 3-4 to 1
   * Uses select projection to load only required fields (id, startsAt, endsAt, hasPremiumFeatures, featureId, isPremium)
   * Returns raw database result without any processing
   */
  async findUserWithActiveEntitlements(
    userId: string,
    now: Date = new Date()
  ): Promise<UserWithActiveEntitlements | null> {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        // Direct entitlements
        userEntitlements: {
          where: {
            entitlement: {
              startsAt: { lte: now },
              endsAt: { gt: now },
            },
          },
          select: {
            entitlement: {
              select: {
                id: true,
                startsAt: true,
                endsAt: true,
                hasPremiumFeatures: true,
                features: {
                  select: {
                    featureId: true,
                    feature: {
                      select: {
                        id: true,
                        isPremium: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        // Group-based entitlements
        groupMembers: {
          select: {
            group: {
              select: {
                entitlements: {
                  where: {
                    entitlement: {
                      startsAt: { lte: now },
                      endsAt: { gt: now },
                    },
                  },
                  select: {
                    entitlement: {
                      select: {
                        id: true,
                        startsAt: true,
                        endsAt: true,
                        hasPremiumFeatures: true,
                        features: {
                          select: {
                            featureId: true,
                            feature: {
                              select: {
                                id: true,
                                isPremium: true,
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }
}
