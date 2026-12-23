export interface Exercise {
  name: string;
  sets: number | string;
  reps: number | string;
  obs?: string;
  notes?: string;
}

export interface GlobalWorkout {
  id: number;
  globalId: number;
  workoutId: number;
  assignedAt?: string;
}

export interface WorkoutCount {
  exercises: number;
  globals: number;
}

export interface WorkoutListItem {
  id: number;
  name: string;
  description?: string | null;
  _count?: WorkoutCount;
}

export interface WorkoutExerciseInfo {
  id: number;
  name: string;
  muscleGroup?: string | null;
}

export interface WorkoutExerciseDetail {
  id: number;
  workoutId: number;
  exerciseId: number;
  sets: number;
  reps: string;
  restTime?: number | null;
  order: number;
  observation?: string | null;
  weight?: string | null;
  tags: string[];
  exercise?: WorkoutExerciseInfo;
}

export interface WorkoutDetail {
  id: number;
  name: string;
  description?: string | null;
  personalId: number;
  exercises: WorkoutExerciseDetail[];
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateWorkoutExercisePayload {
  exerciseId: number;
  sets?: number;
  reps?: string;
  restTime?: number | null;
  order?: number;
  observation?: string | null;
  tags?: string[];
}

export interface CreateWorkoutPayload {
  name: string;
  description?: string | null;
  exercises?: UpdateWorkoutExercisePayload[];
}

export interface CreateWorkoutResponse {
  statusCode: number;
  data: WorkoutDetail;
  message?: string;
}

export interface UpdateWorkoutPayload {
  name?: string;
  description?: string | null;
  exercises?: UpdateWorkoutExercisePayload[];
}

export interface Workout {
  id: number;
  name: string;
  description?: string | null;
  personalId?: number;
  globals?: GlobalWorkout[];
  assignedAt?: string;
  monthsSinceAssigned?: number;
  duration?: string | null;
  observations?: string | null;
  exercises: Exercise[];
  restBeforeSecondBlock?: string | null;
  restAfterSecondBlock?: string | null;
  _count?: WorkoutCount;
}

export interface GetWorkoutsResponse {
  statusCode: number;
  data: Workout[];
  message?: string;
}

export interface GetWorkoutResponse {
  statusCode: number;
  data: WorkoutDetail;
  message?: string;
}

export interface UpdateWorkoutResponse {
  statusCode: number;
  data: WorkoutDetail;
  message?: string;
}

export interface DeleteWorkoutResponse {
  statusCode: number;
  message?: string;
}
