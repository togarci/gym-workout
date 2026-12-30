export interface PersonalStudentWorkoutItem {
  id: number;
  workoutUserId?: number;
  sort?: number;
  name: string;
  description?: string | null;
  assignedAt?: string;
}

export interface PersonalStudent {
  id: number;
  userId: number;
  name: string;
  userName: string;
  email: string;
  workoutsCount: number;
  lastWorkout?: string;
  workouts?: PersonalStudentWorkoutItem[];
}

export type PersonalStudentMock = PersonalStudent;

export type StudentFormMode = 'create' | 'edit';

export interface StudentWorkoutDiff {
  addedWorkoutIds: number[];
  removedWorkoutUserIds: number[];
  orderChanged?: boolean;
}

export interface StudentFormSubmitPayload {
  name?: string;
  userName: string;
  email: string;
  password?: string;
  workoutIds: number[];
  workoutDiff: StudentWorkoutDiff;
}
