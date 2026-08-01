import { fetchAPI } from './api';

export interface UserResponse {
  id: string;
  email: string;
  username: string;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: UserResponse;
}

/**
 * Service to register a new seeker account.
 */
export async function registerUser(username: string, email: string, password: string): Promise<UserResponse> {
  return fetchAPI('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

/**
 * Service to authenticate user and obtain JWT tokens.
 */
export async function loginUser(email: string, password: string): Promise<TokenResponse> {
  return fetchAPI('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/**
 * Request a password reset code.
 */
export async function forgotPassword(email: string): Promise<{ message: string }> {
  return fetchAPI('/api/v1/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/**
 * Reset password using the code.
 */
export async function resetPassword(email: string, code: string, newPassword: string): Promise<{ message: string }> {
  return fetchAPI('/api/v1/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, code, new_password: newPassword }),
  });
}
