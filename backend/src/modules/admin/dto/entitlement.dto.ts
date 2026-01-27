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
