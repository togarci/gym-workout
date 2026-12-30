import { useNuxtApp } from '#app';
import type {
  RegisterPayload,
  RegisterResponse,
  CreateUserPayload,
  CreateUserResponse,
  GetUserResponse,
  UpdateUserPayload,
  UpdateUserResponse,
  DeleteUserPayload,
  DeleteUserResponse,
} from './types';

export async function getUser(id: number): Promise<GetUserResponse> {
  const { $api } = useNuxtApp();
  return $api<GetUserResponse>(`/api/user/${id}`, {
    method: 'GET',
  });
}

export async function registerUser(payload: RegisterPayload): Promise<RegisterResponse> {
  const { $api } = useNuxtApp();
  return $api<RegisterResponse>('/api/user/register', {
    method: 'POST',
    body: payload,
  });
}

export async function createUser(payload: CreateUserPayload): Promise<CreateUserResponse> {
  const { $api } = useNuxtApp();
  return $api<CreateUserResponse>('/api/user/new', {
    method: 'POST',
    body: payload,
  });
}

export async function updateUser({ id, ...data }: UpdateUserPayload): Promise<UpdateUserResponse> {
  const { $api } = useNuxtApp();
  return $api<UpdateUserResponse>(`/api/user/${id}`, {
    method: 'PUT',
    body: data,
  });
}

export async function deleteUser(payload: DeleteUserPayload | number): Promise<DeleteUserResponse> {
  const { $api } = useNuxtApp();
  const id = typeof payload === 'number' ? payload : payload.id;
  return $api<DeleteUserResponse>(`/api/user/${id}`, {
    method: 'DELETE',
  });
}

export * from './types';
