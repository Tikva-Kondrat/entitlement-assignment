import { MobileEntitlementService } from '../../../../modules/mobile/services/entitlement.service';
import { MobileEntitlementRepository, UserWithActiveEntitlements } from '../../../../modules/mobile/repositories/entitlement.repository';
import { NotFoundError, USER_TIERS } from '../../../../shared';

describe('MobileEntitlementService', () => {
  let service: MobileEntitlementService;
  let mockRepository: jest.Mocked<MobileEntitlementRepository>;

  beforeEach(() => {
    mockRepository = {
      findUserWithActiveEntitlements: jest.fn(),
    } as any;

    service = new MobileEntitlementService(mockRepository);
  });

  describe('getEffectiveEntitlements', () => {
    const userId = 'user-123';

    it('should throw NotFoundError when user does not exist', async () => {
      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(null);

      await expect(service.getEffectiveEntitlements(userId)).rejects.toThrow(NotFoundError);
      expect(mockRepository.findUserWithActiveEntitlements).toHaveBeenCalledWith(
        userId,
        expect.any(Date)
      );
    });

    it('should return free tier with null dates when user has no active entitlements', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result).toEqual({
        userId,
        tier: USER_TIERS.FREE,
        features: [],
        startAt: null,
        endAt: null,
        computedAt: expect.any(String),
      });
    });

    it('should return premium tier when entitlement has premium features flag', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: true,
              features: [
                {
                  featureId: 'premium_access',
                  feature: {
                    id: 'premium_access',
                    isPremium: true,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.tier).toBe(USER_TIERS.PREMIUM);
      expect(result.features).toContain('premium_access');
      expect(result.startAt).toBe('2024-01-01T00:00:00.000Z');
      expect(result.endAt).toBe('2024-12-31T23:59:59.000Z');
    });

    it('should return premium tier when feature has isPremium flag', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'advanced_analytics',
                  feature: {
                    id: 'advanced_analytics',
                    isPremium: true,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.tier).toBe(USER_TIERS.PREMIUM);
      expect(result.features).toContain('advanced_analytics');
    });

    it('should return free tier when entitlement has no premium features', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.tier).toBe(USER_TIERS.FREE);
      expect(result.features).toContain('offline_mode');
    });

    it('should merge features from multiple entitlements', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
                {
                  featureId: 'premium_access',
                  feature: {
                    id: 'premium_access',
                    isPremium: true,
                  },
                },
              ],
            },
          },
          {
            entitlement: {
              id: 'ent-2',
              startsAt: new Date('2024-02-01T00:00:00Z'),
              endsAt: new Date('2024-11-30T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'advanced_analytics',
                  feature: {
                    id: 'advanced_analytics',
                    isPremium: true,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toHaveLength(3);
      expect(result.features).toContain('offline_mode');
      expect(result.features).toContain('premium_access');
      expect(result.features).toContain('advanced_analytics');
      expect(result.tier).toBe(USER_TIERS.PREMIUM);
    });

    it('should deduplicate entitlements by ID', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [
          {
            group: {
              entitlements: [
                {
                  entitlement: {
                    id: 'ent-1', // Same ID as direct entitlement
                    startsAt: new Date('2024-01-01T00:00:00Z'),
                    endsAt: new Date('2024-12-31T23:59:59Z'),
                    hasPremiumFeatures: false,
                    features: [
                      {
                        featureId: 'offline_mode',
                        feature: {
                          id: 'offline_mode',
                          isPremium: false,
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      // Should only have one feature, not duplicated
      expect(result.features).toHaveLength(1);
      expect(result.features).toContain('offline_mode');
    });

    it('should calculate earliest startAt and latest endAt from multiple entitlements', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-02-01T00:00:00Z'),
              endsAt: new Date('2024-10-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [],
            },
          },
          {
            entitlement: {
              id: 'ent-2',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.startAt).toBe('2024-01-01T00:00:00.000Z'); // Earliest
      expect(result.endAt).toBe('2024-12-31T23:59:59.000Z'); // Latest
    });

    it('should include group-based entitlements', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [
          {
            group: {
              entitlements: [
                {
                  entitlement: {
                    id: 'ent-2',
                    startsAt: new Date('2024-01-01T00:00:00Z'),
                    endsAt: new Date('2024-12-31T23:59:59Z'),
                    hasPremiumFeatures: true,
                    features: [
                      {
                        featureId: 'premium_access',
                        feature: {
                          id: 'premium_access',
                          isPremium: true,
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toHaveLength(2);
      expect(result.features).toContain('offline_mode');
      expect(result.features).toContain('premium_access');
      expect(result.tier).toBe(USER_TIERS.PREMIUM);
    });

    it('should sort features alphabetically', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'zebra_feature',
                  feature: {
                    id: 'zebra_feature',
                    isPremium: false,
                  },
                },
                {
                  featureId: 'alpha_feature',
                  feature: {
                    id: 'alpha_feature',
                    isPremium: false,
                  },
                },
                {
                  featureId: 'beta_feature',
                  feature: {
                    id: 'beta_feature',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toEqual(['alpha_feature', 'beta_feature', 'zebra_feature']);
    });

    it('should handle entitlement with empty features array', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.tier).toBe(USER_TIERS.FREE);
      expect(result.features).toEqual([]);
      expect(result.startAt).toBe('2024-01-01T00:00:00.000Z');
      expect(result.endAt).toBe('2024-12-31T23:59:59.000Z');
    });

    it('should handle entitlement that starts exactly at now (boundary case)', async () => {
      const now = new Date('2024-06-15T12:00:00Z');
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: now, // Exactly equal to now
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      // Mock repository to use the same 'now' time
      mockRepository.findUserWithActiveEntitlements.mockImplementation(async (id, time) => {
        // Repository filters with startsAt <= now, so this should be included
        return mockUser;
      });

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toContain('offline_mode');
      expect(result.startAt).toBe(now.toISOString());
    });

    it('should exclude entitlement that ends exactly at now (boundary case)', async () => {
      const now = new Date('2024-06-15T12:00:00Z');
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: now, // Exactly equal to now - should be excluded (endsAt > now)
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      // Repository filters with endsAt > now, so this should be excluded
      // Mock to return user with empty entitlements (as repository would filter it out)
      const filteredUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [], // Repository would filter this out
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(filteredUser);

      const result = await service.getEffectiveEntitlements(userId);

      // Should return free tier as entitlement is not active (endsAt === now, not > now)
      expect(result.tier).toBe(USER_TIERS.FREE);
      expect(result.features).toEqual([]);
      expect(result.startAt).toBeNull();
      expect(result.endAt).toBeNull();
    });

    it('should handle user in multiple groups with different entitlements', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [
          {
            group: {
              entitlements: [
                {
                  entitlement: {
                    id: 'ent-2',
                    startsAt: new Date('2024-01-01T00:00:00Z'),
                    endsAt: new Date('2024-12-31T23:59:59Z'),
                    hasPremiumFeatures: false,
                    features: [
                      {
                        featureId: 'premium_access',
                        feature: {
                          id: 'premium_access',
                          isPremium: true,
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            group: {
              entitlements: [
                {
                  entitlement: {
                    id: 'ent-3',
                    startsAt: new Date('2024-01-01T00:00:00Z'),
                    endsAt: new Date('2024-12-31T23:59:59Z'),
                    hasPremiumFeatures: false,
                    features: [
                      {
                        featureId: 'advanced_analytics',
                        feature: {
                          id: 'advanced_analytics',
                          isPremium: true,
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toHaveLength(3);
      expect(result.features).toContain('offline_mode');
      expect(result.features).toContain('premium_access');
      expect(result.features).toContain('advanced_analytics');
      expect(result.tier).toBe(USER_TIERS.PREMIUM);
    });

    it('should handle entitlement with boundary dates (year 2000)', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2000-01-01T00:00:00Z'),
              endsAt: new Date('2000-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      // Mock to simulate that this entitlement is not active (in the past)
      const filteredUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [], // Repository would filter this out as it's in the past
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(filteredUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.tier).toBe(USER_TIERS.FREE);
      expect(result.features).toEqual([]);
    });

    it('should handle entitlement with future boundary dates (year 2100)', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2100-01-01T00:00:00Z'),
              endsAt: new Date('2100-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      // Mock to simulate that this entitlement is not active (in the future)
      const filteredUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [], // Repository would filter this out as startsAt > now
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(filteredUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.tier).toBe(USER_TIERS.FREE);
      expect(result.features).toEqual([]);
    });

    it('should handle entitlement that just started (startsAt < now, very recent)', async () => {
      const now = new Date('2024-06-15T12:00:00Z');
      const justStarted = new Date(now.getTime() - 1000); // 1 second ago

      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: justStarted,
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toContain('offline_mode');
      expect(result.startAt).toBe(justStarted.toISOString());
    });

    it('should handle entitlement that is about to end (endsAt very close to now)', async () => {
      const now = new Date('2024-06-15T12:00:00Z');
      const aboutToEnd = new Date(now.getTime() + 1000); // 1 second in the future

      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: aboutToEnd,
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toContain('offline_mode');
      expect(result.endAt).toBe(aboutToEnd.toISOString());
    });

    it('should handle user with group that has no entitlements', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [
          {
            group: {
              entitlements: [], // Group with no entitlements
            },
          },
        ],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.features).toHaveLength(1);
      expect(result.features).toContain('offline_mode');
      expect(result.tier).toBe(USER_TIERS.FREE);
    });

    it('should handle multiple entitlements with same feature (should deduplicate features)', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode',
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
          {
            entitlement: {
              id: 'ent-2',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: false,
              features: [
                {
                  featureId: 'offline_mode', // Same feature
                  feature: {
                    id: 'offline_mode',
                    isPremium: false,
                  },
                },
              ],
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      // Feature should appear only once
      expect(result.features).toHaveLength(1);
      expect(result.features).toContain('offline_mode');
    });

    it('should handle entitlement with hasPremiumFeatures=true but no features array', async () => {
      const mockUser: UserWithActiveEntitlements = {
        id: userId,
        userEntitlements: [
          {
            entitlement: {
              id: 'ent-1',
              startsAt: new Date('2024-01-01T00:00:00Z'),
              endsAt: new Date('2024-12-31T23:59:59Z'),
              hasPremiumFeatures: true,
              features: [], // Empty features but hasPremiumFeatures flag
            },
          },
        ],
        groupMembers: [],
      };

      mockRepository.findUserWithActiveEntitlements.mockResolvedValue(mockUser);

      const result = await service.getEffectiveEntitlements(userId);

      expect(result.tier).toBe(USER_TIERS.PREMIUM);
      expect(result.features).toEqual([]);
    });
  });
});
