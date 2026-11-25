import { useNuxtApp } from '#app';
import type { AxiosInstance } from 'axios';
import type {
  DeleteWorkoutUserResponse,
  GetPersonalTeamResponse,
  SetWorkoutUserPayload,
  SetWorkoutUserResponse,
} from './types';

export async function getPersonalTeam(): Promise<GetPersonalTeamResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).get<GetPersonalTeamResponse>('/api/personal/team');
  return response.data;
}

export async function setWorkoutUser(
  payload: SetWorkoutUserPayload
): Promise<SetWorkoutUserResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).post<SetWorkoutUserResponse>(
    '/api/workout-user/set',
    payload
  );
  return response.data;
}

export async function deleteWorkoutUser(id: number): Promise<DeleteWorkoutUserResponse> {
  const { $api } = useNuxtApp();
  const response = await ($api as AxiosInstance).delete<DeleteWorkoutUserResponse>(
    `/api/workout-user/${id}`
  );
  return response.data;
}

export * from './types';
