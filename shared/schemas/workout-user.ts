import { z } from 'zod';

const THREE_DAYS_IN_MS = 3 * 24 * 60 * 60 * 1000;

export function parseFutureEndingDate(value: unknown, now: Date = new Date()): Date | null {
  if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) {
    return null;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  if (parsed.getTime() <= now.getTime() + THREE_DAYS_IN_MS) {
    return null;
  }

  return parsed;
}

function getDefaultEndingAt(): Date {
  const date = new Date();
  date.setMonth(date.getMonth() + 3);
  return date;
}

export const setWorkoutUserSchema = z
  .object({
    globalId: z.coerce.number().int().positive('ID do aluno inválido.'),
    workoutIds: z.array(z.coerce.number().int().positive()).optional(),
    workoutId: z.array(z.coerce.number().int().positive()).optional(),
    endingAt: z.union([z.string(), z.number(), z.date(), z.null(), z.undefined()]).optional(),
  })
  .transform((data, ctx) => {
    const rawIds = data.workoutIds ?? data.workoutId ?? [];
    const uniqueWorkoutIds = Array.from(new Set(rawIds));

    if (uniqueWorkoutIds.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['workoutIds'],
        message: 'Os campos `workoutIds` (lista não vazia) e `globalId` são obrigatórios.',
      });
      return z.NEVER;
    }

    const hasEndingAt =
      data.endingAt !== undefined &&
      data.endingAt !== null &&
      !(typeof data.endingAt === 'string' && data.endingAt.trim() === '');

    const parsedEndingAt = hasEndingAt ? parseFutureEndingDate(data.endingAt) : getDefaultEndingAt();
    if (!parsedEndingAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['endingAt'],
        message: 'A data `endingAt` deve ser uma data válida acima de 3 dias a partir de hoje.',
      });
      return z.NEVER;
    }

    return {
      globalId: data.globalId,
      workoutIds: uniqueWorkoutIds,
      endingAt: parsedEndingAt,
    };
  });

export type SetWorkoutUserInput = z.infer<typeof setWorkoutUserSchema>;

export const reorderWorkoutUserSchema = z.object({
  globalId: z.coerce.number().int().positive('ID do aluno inválido.'),
  workoutIds: z
    .array(z.coerce.number().int().positive('ID do treino inválido.'))
    .min(1, 'Informe ao menos um treino para reordenar.')
    .transform((ids) => Array.from(new Set(ids))),
});

export type ReorderWorkoutUserInput = z.infer<typeof reorderWorkoutUserSchema>;
