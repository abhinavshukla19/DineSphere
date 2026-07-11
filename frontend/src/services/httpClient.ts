// Production-Ready HTTP Client (Fetch Wrapper)
// Simulates Axios features: base URL prefix, request interceptors (JWT injection), and response interceptors (401 handle)

import { Config } from './config';
import { AuthService } from './auth';

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

class HttpClient {
  private getHeaders(options: RequestInit): Headers {
    const headers = new Headers(options.headers || {});
    
    // Set Content-Type to JSON if not uploading files/form-data
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    
    // Inject JWT Bearer Token if user is authenticated
    const token = AuthService.getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  }

  private async handleResponse(response: Response): Promise<any> {
    if (!response.ok) {
      // Read the server's real error message first (e.g. "Invalid email or password.").
      let errorMsg = 'An unexpected error occurred';
      try {
        const errorData = await response.json();
        errorMsg = errorData.message || errorMsg;
      } catch {
        // If not JSON
        errorMsg = response.statusText || errorMsg;
      }

      // A 401 is only a genuine "session expired" when we actually held a token
      // (a live session the server rejected). A 401 with NO token is just a normal
      // auth failure — a wrong login, or a protected endpoint fetched before login —
      // so surface the real message and do NOT force a logout / show "session expired".
      if (response.status === 401 && AuthService.getToken()) {
        AuthService.clearSession();
        // Dispatch custom event to trigger React state logout
        window.dispatchEvent(new CustomEvent('dinesphere_unauthorized'));
      }

      throw new Error(errorMsg);
    }

    // Return empty if 204 No Content
    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  // Wraps fetch so a failure to reach the server (backend down, wrong port, offline)
  // surfaces as a clearly-tagged error the API layer can fall back on — distinct from
  // a real HTTP error response (401/400/…), which fetch resolves normally.
  private async doFetch(url: string, init: RequestInit): Promise<Response> {
    try {
      return await fetch(url, init);
    } catch {
      const err = new Error('Cannot reach the server. Is the backend running?');
      (err as any).isNetworkError = true;
      throw err;
    }
  }

  private buildUrl(url: string, params?: Record<string, string>): string {
    // Check if fully qualified URL
    const baseUrl = url.startsWith('http') ? url : `${Config.API_URL}${url}`;
    
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value);
        }
      });
      return `${baseUrl}?${searchParams.toString()}`;
    }
    
    return baseUrl;
  }

  async get<T = any>(url: string, options: RequestOptions = {}): Promise<T> {
    const finalUrl = this.buildUrl(url, options.params);
    const headers = this.getHeaders(options);
    const response = await this.doFetch(finalUrl, {
      ...options,
      method: 'GET',
      headers
    });
    return this.handleResponse(response);
  }

  async post<T = any>(url: string, body?: any, options: RequestOptions = {}): Promise<T> {
    const finalUrl = this.buildUrl(url, options.params);
    const headers = this.getHeaders(options);
    const response = await this.doFetch(finalUrl, {
      ...options,
      method: 'POST',
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    return this.handleResponse(response);
  }

  async put<T = any>(url: string, body?: any, options: RequestOptions = {}): Promise<T> {
    const finalUrl = this.buildUrl(url, options.params);
    const headers = this.getHeaders(options);
    const response = await this.doFetch(finalUrl, {
      ...options,
      method: 'PUT',
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    return this.handleResponse(response);
  }

  async patch<T = any>(url: string, body?: any, options: RequestOptions = {}): Promise<T> {
    const finalUrl = this.buildUrl(url, options.params);
    const headers = this.getHeaders(options);
    const response = await this.doFetch(finalUrl, {
      ...options,
      method: 'PATCH',
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    return this.handleResponse(response);
  }

  async delete<T = any>(url: string, options: RequestOptions = {}): Promise<T> {
    const finalUrl = this.buildUrl(url, options.params);
    const headers = this.getHeaders(options);
    const response = await this.doFetch(finalUrl, {
      ...options,
      method: 'DELETE',
      headers
    });
    return this.handleResponse(response);
  }
}

export const Http = new HttpClient();
