export interface GetExercisesQuery {
  name?: string;
}

export interface RegisterExerciseBody {
  name: string;
  muscleGroup?: string | null;
}

export interface UpdateExerciseBody {
  id: number;
  name?: string;
  muscleGroup?: string | null;
}
