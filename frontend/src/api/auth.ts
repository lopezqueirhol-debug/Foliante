import { apiRequest, type ApiResult } from './client';

export interface Credentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export function login(credentials: Credentials): Promise<ApiResult<LoginResponse>> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function register(credentials: Credentials): Promise<ApiResult<unknown>> {
  return apiRequest<unknown>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}
