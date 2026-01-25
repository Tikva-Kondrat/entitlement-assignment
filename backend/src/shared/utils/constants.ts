/**
 * Shared constants used across the application
 */

// Feature IDs
export const FEATURES = {
  PREMIUM_ACCESS: 'premium_access',
  OFFLINE_MODE: 'offline_mode',
  ADVANCED_ANALYTICS: 'advanced_analytics',
} as const;

export type FeatureId = typeof FEATURES[keyof typeof FEATURES];

// User tiers
export const USER_TIERS = {
  FREE: 'free',
  PREMIUM: 'premium',
} as const;

export type UserTier = typeof USER_TIERS[keyof typeof USER_TIERS];

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;
