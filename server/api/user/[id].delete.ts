import { idParamSchema } from '#shared/schemas/common';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateParams } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['User'],
    summary: 'Remover aluno',
    description: 'Remove um aluno vinculado ao personal autenticado.',
    responses: {
      200: { description: 'Usuário removido com sucesso' },
      403: { description: 'Sem permissão para deletar este usuário' },
      404: { description: 'Usuário não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem deletar alunos.'
    );
    const { id } = await validateParams(event, idParamSchema);

    const user = await prisma.user.findUnique({
      where: { id },
      include: { global: true },
    });

    if (!user) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Usuário não encontrado.',
      });
    }

    if (!user.global || user.global.personalId !== personalId) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
        message: 'Você não tem permissão para deletar este usuário.',
      });
    }

    await prisma.user.delete({
      where: { id },
    });

    return { status: 'user deleted' };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao deletar o usuário.', {
      notFoundMessage: 'Usuário não encontrado.',
    });
  }
});
