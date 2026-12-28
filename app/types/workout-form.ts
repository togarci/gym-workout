import type { StudentWorkoutExercise } from '#shared/types/workout';

export interface EditableWorkoutExercise {
  key: string;
  exerciseId: number | null;
  sets: string;
  reps: string;
  restTime: string;
  observation: string;
  tags: string[];
  initialExpanded?: boolean;
  fallbackName?: string;
}

export interface ExerciseRowErrors {
  exerciseId?: string;
  sets?: string;
  reps?: string;
  restTime?: string;
  observation?: string;
}

export interface StudentWorkoutView {
  id: number;
  name: string;
  description?: string | null;
  exercises: StudentWorkoutExercise[];
}
