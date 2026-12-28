import { idParamSchema } from '#shared/schemas/common';
import { updateUserSchema } from '#shared/schemas/user';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody, validateParams } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['User'],
    summary: 'Atualizar aluno',
    description: 'Atualiza os dados de um aluno pertencente ao personal autenticado.',
    responses: {
      200: { description: 'Usuário atualizado com sucesso' },
      400: { description: 'Dados inválidos' },
      403: { description: 'Sem permissão para modificar este usuário' },
      404: { description: 'Usuário não encontrado' },
      409: { description: 'userName ou email já existe' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem atualizar alunos.'
    );
    const { id } = await validateParams(event, idParamSchema);
    const { userName, email, name } = await validateBody(event, updateUserSchema);

    const user = await prisma.user.findUnique({
      where: { id },
      include: { personal: true, global: true },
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
        message: 'Você não tem permissão para modificar este usuário.',
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(userName !== undefined ? { userName } : {}),
        ...(email !== undefined ? { email } : {}),
        ...(name !== undefined ? { global: { update: { name } } } : {}),
      },
      include: { personal: true, global: true },
    });

    const { password: _, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao atualizar o usuário.', {
      conflictMessage: 'Um usuário com este `userName` ou `email` já existe.',
      notFoundMessage: 'Usuário não encontrado.',
    });
  }
});
