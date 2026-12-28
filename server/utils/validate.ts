import type { H3Event } from 'h3';
import type { z } from 'zod';

function formatIssues(issues: z.core.$ZodIssue[]) {
  return issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

function createValidationError(issues: z.core.$ZodIssue[]) {
  const fields = formatIssues(issues);
  const firstMessage = fields[0]?.message || 'Dados de entrada inválidos.';

  return createError({
    statusCode: 400,
    statusMessage: 'Bad Request',
    message: firstMessage,
    data: {
      code: 'VALIDATION_ERROR',
      detail: firstMessage,
      fields,
    },
  });
}

export async function validateBody<T extends z.ZodType>(
  event: H3Event,
  schema: T
): Promise<z.output<T>> {
  return readValidatedBody(event, (body) => {
    const result = schema.safeParse(body ?? {});
    if (!result.success) {
      throw createValidationError(result.error.issues);
    }
    return result.data;
  });
}

export async function validateQuery<T extends z.ZodType>(
  event: H3Event,
  schema: T
): Promise<z.output<T>> {
  return getValidatedQuery(event, (query) => {
    const result = schema.safeParse(query ?? {});
    if (!result.success) {
      throw createValidationError(result.error.issues);
    }
    return result.data;
  });
}

export async function validateParams<T extends z.ZodType>(
  event: H3Event,
  schema: T
): Promise<z.output<T>> {
  return getValidatedRouterParams(event, (params) => {
    const result = schema.safeParse(params ?? {});
    if (!result.success) {
      throw createValidationError(result.error.issues);
    }
    return result.data;
  });
}
