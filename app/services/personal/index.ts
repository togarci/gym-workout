import { useNuxtApp } from '#app';
import type {
  DeleteWorkoutUserResponse,
  GetPersonalTeamResponse,
  ReorderWorkoutUserPayload,
  ReorderWorkoutUserResponse,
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

export async function reorderWorkoutUser(
  payload: ReorderWorkoutUserPayload
): Promise<ReorderWorkoutUserResponse> {
  const { $api } = useNuxtApp();
  return $api<ReorderWorkoutUserResponse>('/api/workout-user/reorder', {
    method: 'PUT',
    body: payload,
  });
}

export * from './types';
