import { reorderWorkoutUserSchema } from '#shared/schemas/workout-user';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['WorkoutUser'],
    summary: 'Reordenar treinos do aluno',
    description: 'Atualiza o campo sort dos treinos vinculados a um aluno (apenas personal).',
    responses: {
      200: { description: 'Ordem dos treinos atualizada com sucesso' },
      400: { description: 'Dados inválidos' },
      403: { description: 'Sem permissão' },
      404: { description: 'Aluno não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem reordenar treinos de alunos.'
    );
    const { globalId, workoutIds } = await validateBody(event, reorderWorkoutUserSchema);

    const global = await prisma.global.findUnique({
      where: { id: globalId },
      select: { id: true, personalId: true },
    });

    if (!global) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Aluno (global) não encontrado.',
      });
    }

    if (global.personalId !== personalId) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
        message: 'Você não tem permissão para reordenar treinos deste aluno.',
      });
    }

    await prisma.$transaction(
      workoutIds.map((workoutId, index) =>
        prisma.globalWorkout.updateMany({
          where: {
            globalId,
            workoutId,
          },
          data: {
            sort: index,
          },
        })
      )
    );

    return {
      statusCode: 200,
      message: 'Ordem dos treinos atualizada com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao reordenar os treinos do aluno.');
  }
});
