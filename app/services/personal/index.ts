import { useNuxtApp } from '#app';
import type {
  DeleteWorkoutUserResponse,
  GetPersonalTeamResponse,
  SetWorkoutUserPayload,
  SetWorkoutUserResponse,
} from './types';

export async function getPersonalTeam(): Promise<GetPersonalTeamResponse> {
  const { $api } = useNuxtApp();
  return $api<GetPersonalTeamResponse>('/api/personal/team', {
    method: 'GET',
  });
}

export async function setWorkoutUser(
  payload: SetWorkoutUserPayload
): Promise<SetWorkoutUserResponse> {
  const { $api } = useNuxtApp();
  return $api<SetWorkoutUserResponse>('/api/workout-user/set', {
    method: 'POST',
    body: payload,
  });
}

export async function deleteWorkoutUser(id: number): Promise<DeleteWorkoutUserResponse> {
  const { $api } = useNuxtApp();
  return $api<DeleteWorkoutUserResponse>(`/api/workout-user/${id}`, {
    method: 'DELETE',
  });
}

export * from './types';
