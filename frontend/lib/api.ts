const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface APIErrorResponse {
  detail?: string | Array<{ msg: string; loc: string[] }>;
}

export class APIError extends Error {
  status: number;
  detail: string;

  constructor(status: number, message: string, detail: string) {
    super(message);
    this.status = status;
    this.detail = detail;
    this.name = 'APIError';
  }
}

/**
 * Base fetch wrapper that prepends the API URL and automatically attaches JWT headers.
 */
export async function fetchAPI(endpoint: string, options: RequestInit = {}): Promise<any> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  
  const headers = new Headers(options.headers || {});
  
  // Automatically retrieve the stored access token
  const token = typeof window !== 'undefined' ? localStorage.getItem('mindtrace_token') : null;
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle empty 204 No Content responses safely
  if (response.status === 204) {
    return null;
  }

  if (!response.ok) {
    let errorDetail = 'An unexpected network error occurred.';
    try {
      const errorData: APIErrorResponse = await response.json();
      if (errorData.detail) {
        if (typeof errorData.detail === 'string') {
          errorDetail = errorData.detail;
        } else if (Array.isArray(errorData.detail)) {
          errorDetail = errorData.detail.map(err => err.msg).join(', ');
        }
      }
    } catch {
      // Ignored if response is not JSON
    }

    // Trigger local redirect on unauthorized token expiry
    if (response.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('mindtrace_token');
      // Only redirect if not already on the login or register page
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login?expired=true';
      }
    }

    throw new APIError(response.status, `HTTP Error ${response.status}`, errorDetail);
  }

  return response.json();
}
