import { z } from 'zod';

export const workoutExerciseInputSchema = z.object({
  exerciseId: z.coerce.number().int().positive('Selecione um exercício'),
  sets: z.coerce
    .number()
    .int('Informe um número inteiro')
    .min(1, 'Mínimo de 1 série')
    .optional()
    .default(3),
  reps: z.string().trim().min(1, 'Repetições são obrigatórias').optional().default('10'),
  restTime: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((value) => {
      if (value === '' || value === null || value === undefined) return null;
      return Number(value);
    })
    .refine((value) => value === null || (!Number.isNaN(value) && value >= 0), {
      message: 'Descanso inválido',
    })
    .optional(),
  order: z.coerce.number().int().min(0).optional(),
  observation: z.string().trim().nullable().optional(),
  tags: z.array(z.string()).optional().default([]),
});

export const registerWorkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nome do treino é obrigatório')
    .min(2, 'O nome do treino deve ter no mínimo 2 caracteres'),
  description: z.string().trim().nullable().optional(),
  exercises: z.array(workoutExerciseInputSchema).optional().default([]),
});

export type RegisterWorkoutInput = z.infer<typeof registerWorkoutSchema>;

export const updateWorkoutSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Nome do treino é obrigatório')
      .min(2, 'O nome do treino deve ter no mínimo 2 caracteres')
      .optional(),
    description: z.string().trim().nullable().optional(),
    exercises: z.array(workoutExerciseInputSchema).optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined || data.description !== undefined || data.exercises !== undefined,
    { message: 'Informe ao menos um campo para atualização.' }
  );

export type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>;
