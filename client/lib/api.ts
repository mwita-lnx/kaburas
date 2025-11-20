const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = API_URL;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token');
    }
    return null;
  }

  setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token);
    }
  }

  clearToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
    }
  }

  async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: this.getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          error: data.error || 'An error occurred',
          message: data.message,
        };
      }

      return { data };
    } catch (error) {
      return {
        error: 'Network error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone: string;
    business: {
      name: string;
      type: string;
      location?: string;
    };
  }) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me', {
      method: 'GET',
    });
  }

  // Module management endpoints
  async getModules() {
    return this.request('/auth/modules', {
      method: 'GET',
    });
  }

  async addModule(moduleId: string) {
    return this.request('/auth/modules/add', {
      method: 'POST',
      body: JSON.stringify({ module: moduleId }),
    });
  }

  async removeModule(moduleId: string) {
    return this.request('/auth/modules/remove', {
      method: 'POST',
      body: JSON.stringify({ module: moduleId }),
    });
  }

  // Wrapped reports endpoints
  async getWrappedReports() {
    return this.request('/wrapped/reports', {
      method: 'GET',
    });
  }

  async generateWrappedReport(year: number) {
    return this.request('/wrapped/generate', {
      method: 'POST',
      body: JSON.stringify({ year }),
    });
  }

  async getWrappedReportByYear(year: number) {
    return this.request(`/wrapped/reports/${year}`, {
      method: 'GET',
    });
  }
}

export const api = new ApiClient();
