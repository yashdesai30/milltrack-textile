import { DashboardData, Design, Stage } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');
const TOKEN_KEY = 'rivaa_auth_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAuthToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (res.status === 401 && path !== '/auth/login') {
    clearAuthToken();
    window.dispatchEvent(new CustomEvent('rivaa:unauthorized'));
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore json parse errors
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  getAuthStatus: () => request<{ authRequired: boolean }>('/auth/status'),

  login: async (password: string) => {
    const res = await request<{ authRequired: boolean; token: string | null }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    if (res.token) {
      setAuthToken(res.token);
    }
    return res;
  },

  checkAuth: () => request<{ authenticated: boolean; authRequired: boolean }>('/auth/me'),

  logout: () => {
    clearAuthToken();
  },

  getDashboard: () => request<DashboardData>('/dashboard'),

  getDesigns: (params?: { search?: string; stage?: string }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.stage && params.stage !== 'ALL') qs.set('stage', params.stage);
    const query = qs.toString();
    return request<{ designs: Design[] }>(`/designs${query ? `?${query}` : ''}`);
  },

  getDesign: (id: string) => request<{ design: Design }>(`/designs/${id}`),

  createDesign: (payload: {
    designNumber: string;
    partyName?: string;
    fabricQuality?: string;
    initialTop: number;
    initialDupatta: number;
    receivedDate?: string;
    notes?: string;
    lots?: {
      lotNumber: string;
      initialTop: number;
      initialDupatta: number;
      receivedDate?: string;
      notes?: string;
    }[];
    colourways?: {
      colNo: string;
      initialTop: number;
      initialDupatta: number;
    }[];
  }) =>
    request<{ design: Design }>('/designs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateDesign: (
    id: string,
    payload: Partial<{
      designNumber: string;
      partyName: string | null;
      fabricQuality: string | null;
      initialTop: number;
      initialDupatta: number;
      receivedDate: string;
      notes: string | null;
    }>
  ) =>
    request<{ design: Design }>(`/designs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteDesign: (id: string) =>
    request<{ ok: boolean }>(`/designs/${id}`, { method: 'DELETE' }),

  addLot: (
    designId: string,
    payload: {
      lotNumber: string;
      initialTop: number;
      initialDupatta: number;
      receivedDate?: string;
      notes?: string;
    }
  ) =>
    request<{ design: Design }>(`/designs/${designId}/lots`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteLot: (lotId: string) =>
    request<{ design: Design }>(`/lots/${lotId}`, { method: 'DELETE' }),

  addStageLog: (
    designId: string,
    payload: {
      stage: Stage;
      lotId?: string;
      colourwayId?: string;
      topMtr: number;
      dupattaMtr: number;
      note?: string;
      loggedAt?: string;
    }
  ) =>
    request<{ design: Design }>(`/designs/${designId}/stages`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateStageLog: (
    logId: string,
    payload: Partial<{
      stage: Stage;
      topMtr: number;
      dupattaMtr: number;
      note: string | null;
    }>
  ) =>
    request<{ design: Design }>(`/stage-logs/${logId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteStageLog: (logId: string) =>
    request<{ design: Design }>(`/stage-logs/${logId}`, {
      method: 'DELETE',
    }),
};
