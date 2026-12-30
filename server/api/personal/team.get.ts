import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';

defineRouteMeta({
  openAPI: {
    tags: ['Personal'],
    summary: 'Listar alunos do personal',
    description: 'Retorna os alunos vinculados ao personal autenticado e seus treinos.',
    responses: {
      200: { description: 'Lista de alunos do personal' },
      403: { description: 'Acesso restrito a personais' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem acessar a lista de alunos.'
    );

    const globals = await prisma.global.findMany({
      where: {
        personalId,
      },
      include: {
        user: {
          select: {
            id: true,
            userName: true,
            email: true,
            createdAt: true,
            updatedAt: true,
            role: true,
          },
        },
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
    });

    return {
      statusCode: 200,
      data: globals,
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao buscar os alunos do personal.');
  }
});
