import { useNuxtApp } from '#app';
import type {
  CreateWorkoutPayload,
  CreateWorkoutResponse,
  DeleteWorkoutResponse,
  GetWorkoutsResponse,
  GetWorkoutResponse,
  UpdateWorkoutExerciseWeightPayload,
  UpdateWorkoutExerciseWeightResponse,
  UpdateWorkoutPayload,
  UpdateWorkoutResponse,
} from './types';

export async function getWorkouts(): Promise<GetWorkoutsResponse> {
  const { $api } = useNuxtApp();
  return $api<GetWorkoutsResponse>('/api/workout/get', {
    method: 'GET',
  });
}

export async function getWorkout(id: number): Promise<GetWorkoutResponse> {
  const { $api } = useNuxtApp();
  return $api<GetWorkoutResponse>(`/api/workout/${id}`, {
    method: 'GET',
  });
}

export async function registerWorkout(
  payload: CreateWorkoutPayload
): Promise<CreateWorkoutResponse> {
  const { $api } = useNuxtApp();
  return $api<CreateWorkoutResponse>('/api/workout/register', {
    method: 'POST',
    body: payload,
  });
}

export async function updateWorkout(
  id: number,
  payload: UpdateWorkoutPayload
): Promise<UpdateWorkoutResponse> {
  const { $api } = useNuxtApp();
  return $api<UpdateWorkoutResponse>(`/api/workout/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deleteWorkout(id: number): Promise<DeleteWorkoutResponse> {
  const { $api } = useNuxtApp();
  return $api<DeleteWorkoutResponse>(`/api/workout/${id}`, {
    method: 'DELETE',
  });
}

export async function updateWorkoutExerciseWeight(
  payload: UpdateWorkoutExerciseWeightPayload
): Promise<UpdateWorkoutExerciseWeightResponse> {
  const { $api } = useNuxtApp();
  return $api<UpdateWorkoutExerciseWeightResponse>('/api/workout-exercise/weight', {
    method: 'PUT',
    body: payload,
  });
}

export * from './types';
