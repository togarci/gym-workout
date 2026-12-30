export interface PersonalTeamGlobalUser {
  id: number;
  userName: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
  role?: { id: number; name: 'personal' | 'global' } | null;
}

export interface PersonalTeamStudentWorkout {
  id?: number;
  workoutId: number;
  sort?: number;
  assignedAt?: string;
  endingAt?: string;
  workout?: {
    id: number;
    name: string;
    description?: string | null;
  };
}

export interface PersonalTeamGlobal {
  id: number;
  name?: string | null;
  userId: number;
  personalId: number;
  user: PersonalTeamGlobalUser;
  workouts: PersonalTeamStudentWorkout[];
}

export interface GetPersonalTeamResponse {
  statusCode: number;
  data: PersonalTeamGlobal[];
}

export interface DeleteWorkoutUserResponse {
  statusCode: number;
  message: string;
}

export interface SetWorkoutUserPayload {
  globalId: number;
  workoutIds: number[];
  endingAt?: string | Date;
}

export interface AssignedGlobalWorkout {
  id: number;
  globalId: number;
  workoutId: number;
  sort?: number;
  assignedAt?: string;
  endingAt?: string;
  workout: {
    id: number;
    name: string;
    description?: string | null;
  };
}

export interface SetWorkoutUserResponse {
  statusCode: number;
  data: AssignedGlobalWorkout[];
  message: string;
}

export interface ReorderWorkoutUserPayload {
  globalId: number;
  workoutIds: number[];
}

export interface ReorderWorkoutUserResponse {
  statusCode: number;
  message: string;
}
