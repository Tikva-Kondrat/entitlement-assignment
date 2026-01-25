const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/admin';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  userEntitlements?: UserEntitlement[];
}

export interface Entitlement {
  id: string;
  name: string | null;
  startsAt: string;
  endsAt: string;
  features: string[];
  createdAt: string;
  updatedAt: string;
  userEntitlements?: UserEntitlement[];
}

export interface UserEntitlement {
  id: string;
  userId: string;
  entitlementId: string;
  user?: User;
  entitlement?: Entitlement;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });
    return await response.json();
  } catch (error: any) {
    return { success: false, error: error.message || 'Network error' };
  }
}

// Users API
export const usersAPI = {
  getAll: () => fetchAPI<User[]>('/users'),
  getById: (id: string) => fetchAPI<User>(`/users/${id}`),
  create: (data: { email: string; name: string }) =>
    fetchAPI<User>('/users', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { email?: string; name?: string }) =>
    fetchAPI<User>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => fetchAPI(`/users/${id}`, { method: 'DELETE' }),
};

// Entitlements API
export const entitlementsAPI = {
  getAll: () => fetchAPI<Entitlement[]>('/entitlements'),
  getById: (id: string) => fetchAPI<Entitlement>(`/entitlements/${id}`),
  create: (data: { name?: string; startsAt: string; endsAt: string; features: string[] }) =>
    fetchAPI<Entitlement>('/entitlements', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { name?: string; startsAt?: string; endsAt?: string; features?: string[] }) =>
    fetchAPI<Entitlement>(`/entitlements/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => fetchAPI(`/entitlements/${id}`, { method: 'DELETE' }),
};

// Assignments API
export const assignmentsAPI = {
  assign: (entitlementId: string, userIds: string[]) =>
    fetchAPI('/assignments', {
      method: 'POST',
      body: JSON.stringify({ entitlementId, userIds }),
    }),
  unassign: (entitlementId: string, userIds: string[]) =>
    fetchAPI('/assignments', {
      method: 'DELETE',
      body: JSON.stringify({ entitlementId, userIds }),
    }),
  getUserEntitlements: (userId: string) =>
    fetchAPI<UserEntitlement[]>(`/assignments/user/${userId}`),
};
