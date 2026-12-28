import { z } from 'zod';

export const updateWeightSchema = z.object({
  id: z.coerce.number().int().positive('ID do exercício no treino inválido.'),
  weight: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((value) => {
      if (value === null || value === undefined) return null;
      const trimmed = String(value).trim();
      return trimmed || null;
    })
    .refine((value) => value === null || value.length <= 20, {
      message: 'O peso deve ter no máximo 20 caracteres',
    }),
});

export type UpdateWeightInput = z.infer<typeof updateWeightSchema>;

export const updateWeightFormSchema = z.object({
  weight: z
    .string()
    .trim()
    .max(20, 'O peso deve ter no máximo 20 caracteres')
    .nullable()
    .optional(),
});

export type UpdateWeightField = 'weight';
export interface UpdateWeightFormValues {
  weight: string;
}
export type UpdateWeightFormErrors = Partial<Record<UpdateWeightField, string>>;
