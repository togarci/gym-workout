import { idParamSchema } from '#shared/schemas/common';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateParams } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['User'],
    summary: 'Buscar aluno por ID',
    description: 'Retorna os dados de um aluno vinculado ao personal autenticado e seus treinos.',
    responses: {
      200: { description: 'Aluno encontrado' },
      400: { description: 'ID inválido' },
      403: { description: 'Sem permissão para visualizar este usuário' },
      404: { description: 'Usuário não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem visualizar dados de alunos.'
    );
    const { id } = await validateParams(event, idParamSchema);

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        role: {
          select: {
            id: true,
            name: true,
          },
        },
        global: {
          include: {
            workouts: {
              select: {
                id: true,
                workoutId: true,
                sort: true,
                assignedAt: true,
                endingAt: true,
                workout: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                  },
                },
              },
              orderBy: [{ sort: 'asc' }, { assignedAt: 'desc' }],
            },
          },
        },
      },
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
        message: 'Você não tem permissão para visualizar este usuário.',
      });
    }

    const { password: _, ...userWithoutPassword } = user;

    return {
      statusCode: 200,
      data: userWithoutPassword,
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao buscar o usuário.', {
      notFoundMessage: 'Usuário não encontrado.',
    });
  }
});
