import { idParamSchema } from '#shared/schemas/common';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateParams } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['Exercise'],
    summary: 'Buscar exercício por ID',
    responses: {
      200: { description: 'Exercício encontrado' },
      400: { description: 'ID inválido' },
      404: { description: 'Exercício não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { id } = await validateParams(event, idParamSchema);

    const exercise = await prisma.exercise.findUnique({
      where: { id },
    });

    if (!exercise) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Exercício não encontrado.',
      });
    }

    return {
      statusCode: 200,
      data: exercise,
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao buscar o exercício.');
  }
});
