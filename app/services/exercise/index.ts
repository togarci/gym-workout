import { useNuxtApp } from '#app';
import type {
  GetExercisesResponse,
  GetExerciseResponse,
  RegisterExercisePayload,
  RegisterExerciseResponse,
  UpdateExercisePayload,
  UpdateExerciseResponse,
} from './types';

export async function getExercises(name?: string): Promise<GetExercisesResponse> {
  const { $api } = useNuxtApp();
  return $api<GetExercisesResponse>('/api/exercise/get', {
    method: 'GET',
    query: name ? { name } : undefined,
  });
}

export async function getExercise(id: number): Promise<GetExerciseResponse> {
  const { $api } = useNuxtApp();
  return $api<GetExerciseResponse>(`/api/exercise/${id}`, {
    method: 'GET',
  });
}

export async function registerExercise(
  payload: RegisterExercisePayload
): Promise<RegisterExerciseResponse> {
  const { $api } = useNuxtApp();
  return $api<RegisterExerciseResponse>('/api/exercise/register', {
    method: 'POST',
    body: payload,
  });
}

export async function updateExercise(
  payload: UpdateExercisePayload
): Promise<UpdateExerciseResponse> {
  const { $api } = useNuxtApp();
  return $api<UpdateExerciseResponse>('/api/exercise/update', {
    method: 'PUT',
    body: payload,
  });
}

export * from './types';
