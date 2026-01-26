/**
 * Shared constants used across the application
 */

// User tiers
export const USER_TIERS = {
  FREE: 'free',
  PREMIUM: 'premium',
} as const;

export type UserTier = typeof USER_TIERS[keyof typeof USER_TIERS];
