import { API_URL } from '../config';
import { uniqueEmail } from './data';

export interface ApiResponse<T = unknown> {
  status: number;
  body: T;
}

interface RequestOptions {
  body?: unknown;
  token?: string;
}

async function request<T>(
  method: string,
  path: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const text = await response.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  return { status: response.status, body: body as T };
}

export function apiGet<T = unknown>(path: string, token?: string): Promise<ApiResponse<T>> {
  return request<T>('GET', path, { token });
}

export function apiPost<T = unknown>(
  path: string,
  body: unknown,
  token?: string
): Promise<ApiResponse<T>> {
  return request<T>('POST', path, { body, token });
}

export function apiPut<T = unknown>(
  path: string,
  body: unknown,
  token?: string
): Promise<ApiResponse<T>> {
  return request<T>('PUT', path, { body, token });
}

export function apiDelete<T = unknown>(path: string, token?: string): Promise<ApiResponse<T>> {
  return request<T>('DELETE', path, { token });
}

export interface TestUser {
  id: number;
  email: string;
  password: string;
  token: string;
}

export async function registerAndLogin(password = 'clave-prueba-1234'): Promise<TestUser> {
  const email = uniqueEmail();

  const created = await apiPost<{ id: number; email: string }>('/auth/register', {
    email,
    password,
  });
  if (created.status !== 201) {
    throw new Error(`No se pudo registrar el usuario de prueba: ${created.status}`);
  }

  const session = await apiPost<{ token: string }>('/auth/login', { email, password });
  if (session.status !== 200) {
    throw new Error(`No se pudo iniciar sesion del usuario de prueba: ${session.status}`);
  }

  return { id: created.body.id, email, password, token: session.body.token };
}

export function errorMessages(body: unknown): string[] {
  const errors = (body as { errors?: unknown } | null)?.errors;
  return Array.isArray(errors) ? errors.map(String) : [];
}
