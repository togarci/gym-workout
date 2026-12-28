import { isError } from 'h3';
import { Prisma } from '~~/server/generated/prisma/client';

export interface ApiErrorOptions {
  code?: string;
  conflictMessage?: string;
  notFoundMessage?: string;
}

export function handleApiError(
  error: unknown,
  fallbackMessage: string,
  options: ApiErrorOptions = {}
): never {
  if (isError(error)) {
    throw error;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Conflict',
        message: options.conflictMessage || 'Registro duplicado.',
        data: { code: 'CONFLICT', detail: options.conflictMessage || 'Registro duplicado.' },
      });
    }

    if (error.code === 'P2025') {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: options.notFoundMessage || 'Registro não encontrado.',
        data: { code: 'NOT_FOUND', detail: options.notFoundMessage || 'Registro não encontrado.' },
      });
    }
  }

  console.error(fallbackMessage, error);
  throw createError({
    statusCode: 500,
    statusMessage: 'Internal Server Error',
    message: fallbackMessage,
    data: { code: options.code || 'INTERNAL_ERROR', detail: fallbackMessage },
  });
}
