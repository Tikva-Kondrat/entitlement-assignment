export type AssignEntitlementToUsersDto = {
  entitlementId: string;
  userIds: string[];
}

export type UnassignEntitlementFromUsersDto = AssignEntitlementToUsersDto

export type AssignedResult = {
  assigned: number
}

export type UnassignedResult = {
  unassigned: number
}

