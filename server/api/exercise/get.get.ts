import { getExercisesQuerySchema } from '#shared/schemas/exercise';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateQuery } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['Exercise'],
    summary: 'Listar exercícios',
    description: 'Lista o catálogo de exercícios, com filtro opcional por nome.',
    responses: {
      200: { description: 'Lista de exercícios' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { name } = await validateQuery(event, getExercisesQuerySchema);
    const user = event.context.user;

    const personalId = user?.role?.name === 'personal' ? (user.personal?.id ?? null) : null;

    const exercises = await prisma.exercise.findMany({
      where: name
        ? {
            name: {
              contains: name,
              mode: 'insensitive',
            },
          }
        : undefined,
      include: {
        _count: {
          select: {
            workouts: personalId ? { where: { workout: { personalId } } } : true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return {
      statusCode: 200,
      data: exercises,
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao buscar exercícios.');
  }
});
