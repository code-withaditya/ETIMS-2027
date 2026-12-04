/**
 * Enterprise API Client for ETIMS 2027 Backend REST API
 * Automatically detects backend availability and handles authentication headers.
 */

const rawEnvUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = rawEnvUrl.trim().replace(/\/+$/, '');

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;

    // Check staff admin session
    const adminSession = localStorage.getItem('etims.admin_session');
    if (adminSession) {
      try {
        const parsed = JSON.parse(adminSession);
        if (parsed.token) return parsed.token;
      } catch (e) {
        // ignore
      }
    }

    // Check delegate session
    const delegateSession = localStorage.getItem('etims.delegate_session');
    if (delegateSession) {
      try {
        const parsed = JSON.parse(delegateSession);
        if (parsed.token) return parsed.token;
      } catch (e) {
        // ignore
      }
    }

    return localStorage.getItem('etims.jwt_token');
  }

  async isBackendReachable(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      });
      return res.ok;
    } catch (err) {
      return false;
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const rawBase = this.baseUrl || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const cleanBase = rawBase.trim().replace(/\/+$/, '') || 'http://localhost:5000/api';
    const cleanEndpoint = endpoint.trim().startsWith('/') ? endpoint.trim() : `/${endpoint.trim()}`;
    const url = `${cleanBase}${cleanEndpoint}`;
    console.log('[API Request URL]:', url);
    const token = this.getAuthToken();

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      ...(options.headers as Record<string, string> || {})
    };

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers
    });

    const text = await response.text();
    let data: any;
    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}: ${text.slice(0, 100)}`);
      }
      throw new Error(`Unexpected non-JSON response from server (status ${response.status}). Ensure the backend API server is running at ${this.baseUrl}.`);
    }

    if (!response.ok) {
      throw new Error(data.message || `API request failed with status ${response.status}`);
    }

    return data;
  }

  get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body)
    });
  }

  put<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body)
    });
  }

  patch<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body)
    });
  }

  delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient(API_BASE_URL);
