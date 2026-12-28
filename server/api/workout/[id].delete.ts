import { idParamSchema } from '#shared/schemas/common';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateParams } from '~~/server/utils/validate';
import { validateWorkoutOwnership } from '~~/server/utils/workout';

defineRouteMeta({
  openAPI: {
    tags: ['Workout'],
    summary: 'Deletar treino',
    description: 'Remove um treino pertencente ao personal autenticado.',
    responses: {
      200: { description: 'Treino deletado com sucesso' },
      403: { description: 'Sem permissão' },
      404: { description: 'Treino não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem deletar treinos.'
    );
    const { id } = await validateParams(event, idParamSchema);

    await validateWorkoutOwnership(
      event,
      id,
      personalId,
      'Você não tem permissão para deletar este treino.'
    );

    await prisma.workout.delete({
      where: { id },
    });

    return {
      statusCode: 200,
      message: 'Treino deletado com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao deletar o treino.');
  }
});
