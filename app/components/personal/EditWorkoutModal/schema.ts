import * as Yup from 'yup';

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

export default editWorkoutFormSchema;
