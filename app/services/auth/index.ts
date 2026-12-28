import { useNuxtApp } from '#app';
import type {
  LoginPayload,
  LoginResponse,
  RevalidateResponse,
  LogoutResponse,
} from './types';

export async function loginUser(payload: LoginPayload): Promise<LoginResponse> {
  const { $api } = useNuxtApp();
  return $api<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export async function revalidateToken(): Promise<RevalidateResponse> {
  const { $api } = useNuxtApp();
  return $api<RevalidateResponse>('/api/auth/revalidate', {
    method: 'GET',
  });
}

export async function logoutUser(): Promise<LogoutResponse> {
  const { $api } = useNuxtApp();
  return $api<LogoutResponse>('/api/auth/logout', {
    method: 'POST',
  });
}

export * from './types';
