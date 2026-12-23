import * as Yup from 'yup';
import { ValidationError } from 'yup';
import type { EditableWorkoutExercise, ExerciseRowErrors } from './WorkoutExerciseRow.vue';

export interface EditWorkoutFormValues {
  name: string;
  description: string;
  exercises: EditableWorkoutExercise[];
}

export interface EditWorkoutFormErrors {
  name?: string;
  description?: string;
  exercises: Record<number, ExerciseRowErrors>;
}

const workoutExerciseSchema = Yup.object({
  exerciseId: Yup.number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null || originalValue === undefined
        ? undefined
        : Number(originalValue)
    )
    .typeError('Selecione um exercício')
    .required('Selecione um exercício'),
  sets: Yup.number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null || originalValue === undefined
        ? undefined
        : Number(originalValue)
    )
    .typeError('Informe um número válido')
    .integer('Informe um número inteiro')
    .min(1, 'Mínimo de 1 série')
    .required('Séries são obrigatórias'),
  reps: Yup.string().trim().required('Repetições são obrigatórias'),
  restTime: Yup.number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null || originalValue === undefined
        ? null
        : Number(originalValue)
    )
    .nullable()
    .min(0, 'Descanso inválido'),
  observation: Yup.string().trim().nullable(),
});

const editWorkoutFormSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'O nome do treino deve ter no mínimo 2 caracteres')
    .required('Nome do treino é obrigatório'),
  description: Yup.string().trim().nullable(),
  exercises: Yup.array().of(workoutExerciseSchema).default([]),
});

export function validateEditWorkoutForm(form: EditWorkoutFormValues): EditWorkoutFormErrors {
  const result: EditWorkoutFormErrors = { exercises: {} };

  try {
    editWorkoutFormSchema.validateSync(form, { abortEarly: false });
    return result;
  } catch (error) {
    if (!(error instanceof ValidationError)) return result;

    error.inner.forEach((item) => {
      if (!item.path) return;

      if (item.path === 'name' && !result.name) {
        result.name = item.message;
        return;
      }

      if (item.path === 'description' && !result.description) {
        result.description = item.message;
        return;
      }

      const match = item.path.match(/^exercises\[(\d+)\]\.(\w+)$/);
      if (match) {
        const idx = Number(match[1]);
        const field = match[2] as keyof ExerciseRowErrors;
        if (!result.exercises[idx]) result.exercises[idx] = {};
        if (!result.exercises[idx][field]) {
          result.exercises[idx][field] = item.message;
        }
      }
    });

    return result;
  }
}

export function hasEditWorkoutFormErrors(errors: EditWorkoutFormErrors): boolean {
  return (
    Boolean(errors.name) ||
    Boolean(errors.description) ||
    Object.keys(errors.exercises).length > 0
  );
}

export default editWorkoutFormSchema;
