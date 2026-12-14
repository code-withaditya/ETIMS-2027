/**
 * Enterprise API Client for ETIMS 2027 Backend REST API
 * Uses NEXT_PUBLIC_API_URL in production and localhost:5000/api in local development.
 */

import { STORE_KEYS } from '@/config/store-keys';

const rawEnvUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = rawEnvUrl.trim().replace(/\/+$/, '');

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;

    const isAdminRoute = window.location.pathname.startsWith('/admin');
    const isVolunteerRoute = window.location.pathname.startsWith('/volunteers');
    const orderedKeys = isAdminRoute
      ? [
          'etims.admin_jwt_token',
          STORE_KEYS.ADMIN_SESSION,
          'etims.admin_session',
          'etims.jwt_token',
          STORE_KEYS.DELEGATE_SESSION,
          'etims.delegate_session',
        ]
      : isVolunteerRoute
      ? [
          'etims.volunteer_jwt_token',
          'etims.admin_jwt_token',
          STORE_KEYS.ADMIN_SESSION,
          'etims.admin_session',
        ]
      : [
          'etims.jwt_token',
          STORE_KEYS.DELEGATE_SESSION,
          'etims.delegate_session',
          'etims.admin_jwt_token',
          STORE_KEYS.ADMIN_SESSION,
          'etims.admin_session',
        ];

    for (const key of orderedKeys) {
      const raw = sessionStorage.getItem(key) ?? localStorage.getItem(key);
      if (!raw) continue;
      if (key === 'etims.jwt_token' || key === 'etims.admin_jwt_token' || key === 'etims.volunteer_jwt_token') {
        return raw;
      }
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.token) return parsed.token;
      } catch {
        // ignore malformed storage entry
      }
    }

    return null;
  }

  async isBackendReachable(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const rawBase = this.baseUrl || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const cleanBase = rawBase.trim().replace(/\/+$/, '') || 'http://localhost:5000/api';

    if (
      typeof window !== 'undefined' &&
      !process.env.NEXT_PUBLIC_API_URL &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1' &&
      cleanBase.includes('localhost')
    ) {
      throw new Error('NEXT_PUBLIC_API_URL is not configured for this deployment.');
    }

    const cleanEndpoint = endpoint.trim().startsWith('/') ? endpoint.trim() : `/${endpoint.trim()}`;
    const url = `${cleanBase}${cleanEndpoint}`;
    const token = this.getAuthToken();

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        headers,
      });
    } catch (networkErr: any) {
      throw new Error(`Cannot reach backend API (${url}): ${networkErr?.message || 'Failed to fetch'}`);
    }

    const text = await response.text();
    let data: any;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}: ${text.slice(0, 120)}`);
      }
      throw new Error(`Unexpected non-JSON response from server (status ${response.status}).`);
    }

    if (!response.ok) {
      const err: any = new Error(data.message || `API request failed with status ${response.status}`);
      err.status = response.status;
      throw err;
    }

    return data;
  }

  get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async getBlob(endpoint: string, options: RequestInit = {}): Promise<ArrayBuffer> {
    const rawBase = this.baseUrl || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const cleanBase = rawBase.trim().replace(/\/+$/, '') || 'http://localhost:5000/api';
    const cleanEndpoint = endpoint.trim().startsWith('/') ? endpoint.trim() : `/${endpoint.trim()}`;
    const url = `${cleanBase}${cleanEndpoint}`;
    const token = this.getAuthToken();

    const headers: Record<string, string> = {
      Accept: 'application/pdf',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const text = await response.text();
      let data: any;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text || `API request failed with status ${response.status}` };
      }
      const err: any = new Error(data.message || `API request failed with status ${response.status}`);
      err.status = response.status;
      throw err;
    }

    return await response.arrayBuffer();
  }

  post<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  put<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  patch<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient(API_BASE_URL);
