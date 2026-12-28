import { z } from 'zod';
import type { EditableWorkoutExercise, ExerciseRowErrors } from '~/types/workout-form';

export interface WorkoutFormValues {
  name: string;
  description: string;
  exercises: EditableWorkoutExercise[];
}

export interface WorkoutFormErrors {
  name?: string;
  description?: string;
  exercises: Record<number, ExerciseRowErrors>;
}

const workoutExerciseFormSchema = z.object({
  exerciseId: z
    .union([z.number(), z.string()])
    .refine(
      (value) => value !== '' && !Number.isNaN(Number(value)) && Number(value) > 0,
      'Selecione um exercício'
    ),
  sets: z
    .union([z.number(), z.string()])
    .refine((value) => value !== '', 'Séries são obrigatórias')
    .refine((value) => !Number.isNaN(Number(value)), 'Informe um número válido')
    .refine((value) => Number.isInteger(Number(value)), 'Informe um número inteiro')
    .refine((value) => Number(value) >= 1, 'Mínimo de 1 série'),
  reps: z.string().trim().min(1, 'Repetições são obrigatórias'),
  restTime: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .refine((value) => {
      if (value === '' || value === null || value === undefined) return true;
      const num = Number(value);
      return !Number.isNaN(num) && num >= 0;
    }, 'Descanso inválido'),
  observation: z.string().trim().nullable().optional(),
});

const workoutFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nome do treino é obrigatório')
    .min(2, 'O nome do treino deve ter no mínimo 2 caracteres'),
  description: z.string().trim().nullable().optional(),
  exercises: z.array(workoutExerciseFormSchema).default([]),
});

export function validateWorkoutForm(form: WorkoutFormValues): WorkoutFormErrors {
  const result: WorkoutFormErrors = { exercises: {} };
  const parsed = workoutFormSchema.safeParse(form);
  if (parsed.success) return result;

  for (const issue of parsed.error.issues) {
    const [root, index, field] = issue.path;

    if (root === 'name' && !result.name) {
      result.name = issue.message;
      continue;
    }

    if (root === 'description' && !result.description) {
      result.description = issue.message;
      continue;
    }

    if (root === 'exercises' && typeof index === 'number' && typeof field === 'string') {
      const exerciseField = field as keyof ExerciseRowErrors;
      if (!result.exercises[index]) result.exercises[index] = {};
      if (!result.exercises[index][exerciseField]) {
        result.exercises[index][exerciseField] = issue.message;
      }
    }
  }

  return result;
}

export function validateWorkoutExerciseRow(exercise: EditableWorkoutExercise): ExerciseRowErrors {
  const parsed = workoutExerciseFormSchema.safeParse(exercise);
  if (parsed.success) return {};

  const errors: ExerciseRowErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as keyof ExerciseRowErrors | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

export function hasWorkoutFormErrors(errors: WorkoutFormErrors): boolean {
  return (
    Boolean(errors.name) ||
    Boolean(errors.description) ||
    Object.keys(errors.exercises).length > 0
  );
}

export default workoutFormSchema;
