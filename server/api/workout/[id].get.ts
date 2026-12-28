import { idParamSchema } from '#shared/schemas/common';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateParams } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['Workout'],
    summary: 'Buscar treino por ID',
    description: 'Retorna detalhes e exercícios de um treino autorizado para o usuário.',
    responses: {
      200: { description: 'Treino encontrado' },
      403: { description: 'Sem permissão para acessar este treino' },
      404: { description: 'Treino não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const user = event.context.user;

    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Usuário não autenticado.',
      });
    }

    const { id } = await validateParams(event, idParamSchema);

    const workout = await prisma.workout.findUnique({
      where: { id },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
        globals: {
          select: {
            global: {
              select: { userId: true },
            },
          },
        },
      },
    });

    if (!workout) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Treino não encontrado.',
      });
    }

    if (user.role?.name === 'personal') {
      const personalId =
        user.personal?.id ??
        (
          await prisma.personal.findUnique({
            where: { userId: user.id },
            select: { id: true },
          })
        )?.id;

      if (!personalId || personalId !== workout.personalId) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para acessar este treino.',
        });
      }
    } else {
      const isAssignedToStudent = workout.globals.some((item) => item.global.userId === user.id);

      if (!isAssignedToStudent) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para acessar este treino.',
        });
      }
    }

    const { globals: _globals, ...workoutData } = workout;

    return {
      statusCode: 200,
      data: workoutData,
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao buscar o treino.');
  }
});
