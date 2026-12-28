import { updateWeightSchema } from '#shared/schemas/workout-exercise';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['WorkoutExercise'],
    summary: 'Atualizar carga de exercício no treino',
    description: 'Atualiza o peso registrado em um exercício de treino.',
    responses: {
      200: { description: 'Peso atualizado com sucesso' },
      400: { description: 'Dados inválidos' },
      403: { description: 'Sem permissão' },
      404: { description: 'Exercício do treino não encontrado' },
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

    const { id, weight } = await validateBody(event, updateWeightSchema);

    const existing = await prisma.workoutExercise.findUnique({
      where: { id },
      include: {
        workout: {
          select: {
            personalId: true,
            globals: {
              select: {
                global: {
                  select: { userId: true },
                },
              },
            },
          },
        },
      },
    });

    if (!existing) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Exercício do treino não encontrado.',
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

      if (!personalId || personalId !== existing.workout.personalId) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para atualizar este exercício.',
        });
      }
    } else {
      const isAssignedToStudent = existing.workout.globals.some(
        (item) => item.global.userId === user.id
      );

      if (!isAssignedToStudent) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para atualizar este exercício.',
        });
      }
    }

    const updatedExercise = await prisma.workoutExercise.update({
      where: { id },
      data: {
        weight,
      },
    });

    return {
      statusCode: 200,
      data: updatedExercise,
      message: 'Peso atualizado com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao atualizar o peso do exercício.');
  }
});
