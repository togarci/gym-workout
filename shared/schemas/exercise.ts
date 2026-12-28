import { z } from 'zod';

export const getExercisesQuerySchema = z.object({
  name: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((value) => {
      const raw = Array.isArray(value) ? value[0] : value;
      const trimmed = raw?.trim();
      return trimmed ? trimmed : undefined;
    }),
});

export type GetExercisesQueryInput = z.infer<typeof getExercisesQuerySchema>;

export const registerExerciseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nome do exercício é obrigatório')
    .min(2, 'O nome do exercício deve ter no mínimo 2 caracteres'),
  muscleGroup: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((value) => value || null),
});

export type RegisterExerciseInput = z.infer<typeof registerExerciseSchema>;

export const updateExerciseSchema = z
  .object({
    id: z.coerce.number().int().positive('O ID do exercício é obrigatório para atualização.'),
    name: z
      .string()
      .trim()
      .min(1, 'Nome do exercício é obrigatório')
      .min(2, 'O nome do exercício deve ter no mínimo 2 caracteres')
      .optional(),
    muscleGroup: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((value) => (value === undefined ? undefined : value || null)),
  })
  .refine((data) => data.name !== undefined || data.muscleGroup !== undefined, {
    message: 'Informe ao menos um campo para atualização.',
  });

export type UpdateExerciseInput = z.infer<typeof updateExerciseSchema>;

export const editExerciseFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nome do exercício é obrigatório')
    .min(2, 'O nome do exercício deve ter no mínimo 2 caracteres'),
  muscleGroup: z.string().trim().nullable().optional(),
});

export type EditExerciseField = 'name' | 'muscleGroup';
export interface EditExerciseFormValues {
  name: string;
  muscleGroup: string;
}
export type EditExerciseFormErrors = Partial<Record<EditExerciseField, string>>;
