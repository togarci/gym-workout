export interface PersonalStudentWorkoutItem {
  id: number;
  workoutUserId?: number;
  name: string;
  description?: string | null;
  assignedAt?: string;
}

export interface PersonalStudent {
  id: number;
  name: string;
  userName: string;
  email: string;
  workoutsCount: number;
  lastWorkout?: string;
  workouts?: PersonalStudentWorkoutItem[];
}

export type PersonalStudentMock = PersonalStudent;
