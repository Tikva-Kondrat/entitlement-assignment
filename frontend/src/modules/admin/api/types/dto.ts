/**
 * DTOs aligned with backend schema and API responses.
 * Mirrors backend shared types and Prisma models.
 */

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/* ---------- Feature (Prisma model) ---------- */

export interface FeatureDto {
  id: string;
  isPremium: boolean;
  createdAt: string;
  entitlements?: Array<{ entitlementId: string }>;
}

/* ---------- Entitlement ↔ Feature (M:N) ---------- */

export interface EntitlementFeatureDto {
  entitlementId: string;
  featureId: string;
  feature?: {
    id: string;
    isPremium: boolean;
  };
}

/* ---------- User (Prisma model) ---------- */

export interface UserDto {
  id: string;
  email: string;
  name: string;
  // createdAt: string;
  // updatedAt: string;
  userEntitlements?: UserEntitlementDto[];
}

/* ---------- Entitlement (Prisma model) ---------- */

export interface EntitlementDto {
  id: string;
  name: string | null;
  startsAt: string;
  endsAt: string;
  hasPremiumFeatures: boolean;
  createdAt: string;
  updatedAt: string;
  /** Features relation with feature details */
  features?: Array<{
    featureId: string;
    feature: {
      id: string;
      isPremium: boolean;
    };
  }>;
  /** Count of related entities */
  _count?: {
    userEntitlements: number;
  };
}

/* ---------- User ↔ Entitlement (M:N) ---------- */

export interface UserEntitlementDto {
  id: string;
  userId: string;
  entitlementId: string;
  createdAt: string;
  user?: UserDto;
  entitlement?: EntitlementDto;
}

/* ---------- Assignment API results ---------- */

export interface AssignResultDto {
  assigned: number;
  failed: number;
  total: number;
}

export interface UnassignResultDto {
  unassigned: number;
}

/* ---------- Request DTOs (API bodies) ---------- */

export interface CreateUserDto {
  email: string;
  name: string;
}

export interface UpdateUserDto {
  email?: string;
  name?: string;
}

export interface CreateEntitlementDto {
  name?: string;
  startsAt: string;
  endsAt: string;
  features: string[];
}

export interface UpdateEntitlementDto {
  name?: string;
  startsAt?: string;
  endsAt?: string;
  features?: string[];
}

export interface AssignDto {
  entitlementId: string;
  userIds: string[];
}

/** Same as AssignDto; used for unassign request body. */
export type UnassignDto = AssignDto;

export interface CreateFeatureDto {
  id: string;
  isPremium?: boolean;
}
