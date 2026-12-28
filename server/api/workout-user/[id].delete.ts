import { idParamSchema } from '#shared/schemas/common';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateParams } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['WorkoutUser'],
    summary: 'Desvincular treino de aluno',
    description: 'Remove o vínculo entre um treino e um aluno (apenas personal).',
    responses: {
      200: { description: 'Treino desvinculado com sucesso' },
      403: { description: 'Sem permissão' },
      404: { description: 'Vínculo não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { id } = await validateParams(event, idParamSchema);

    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem desvincular treinos de alunos.'
    );

    const globalWorkout = await prisma.globalWorkout.findUnique({
      where: { id },
      include: {
        workout: {
          select: { personalId: true },
        },
        global: {
          select: { personalId: true },
        },
      },
    });

    if (!globalWorkout) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Vínculo de treino com o aluno não encontrado.',
      });
    }

    if (
      globalWorkout.workout.personalId !== personalId ||
      globalWorkout.global.personalId !== personalId
    ) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
        message: 'Você não tem permissão para desvincular este treino.',
      });
    }

    await prisma.globalWorkout.delete({
      where: { id },
    });

    return {
      statusCode: 200,
      message: 'Treino desvinculado do aluno com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao desvincular o treino do aluno.');
  }
});
