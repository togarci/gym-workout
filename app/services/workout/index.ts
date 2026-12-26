import { useNuxtApp } from '#app';
import type { AxiosInstance } from 'axios';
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

export async function getWorkouts(userName?: string): Promise<GetWorkoutsResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).get<GetWorkoutsResponse>('/api/workout/get', {
    params: userName ? { userName } : undefined,
  });
  return response.data;
}

export async function getWorkout(id: number): Promise<GetWorkoutResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).get<GetWorkoutResponse>(`/api/workout/${id}`);
  return response.data;
}

export async function registerWorkout(
  payload: CreateWorkoutPayload
): Promise<CreateWorkoutResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).post<CreateWorkoutResponse>(
    '/api/workout/register',
    payload
  );
  return response.data;
}

export async function updateWorkout(
  id: number,
  payload: UpdateWorkoutPayload
): Promise<UpdateWorkoutResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).put<UpdateWorkoutResponse>(
    `/api/workout/${id}`,
    payload
  );
  return response.data;
}

export async function deleteWorkout(id: number): Promise<DeleteWorkoutResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).delete<DeleteWorkoutResponse>(`/api/workout/${id}`);
  return response.data;
}

export async function updateWorkoutExerciseWeight(
  payload: UpdateWorkoutExerciseWeightPayload
): Promise<UpdateWorkoutExerciseWeightResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).put<UpdateWorkoutExerciseWeightResponse>(
    '/api/workout-exercise/weight',
    payload
  );
  return response.data;
}

export * from './types';
