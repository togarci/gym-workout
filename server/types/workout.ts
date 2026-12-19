export interface WorkoutExerciseInput {
  exerciseId: number;
  sets?: number;
  reps?: string;
  restTime?: number | null;
  order?: number;
  observation?: string | null;
  tags?: string[];
}

export interface RegisterWorkoutBody {
  name: string;
  description?: string | null;
  globalId?: number;
  exercises?: WorkoutExerciseInput[];
}

export interface UpdateWorkoutBody {
  name?: string;
  description?: string | null;
  exercises?: WorkoutExerciseInput[];
}
