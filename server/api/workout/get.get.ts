import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';

defineRouteMeta({
  openAPI: {
    tags: ['Workout'],
    summary: 'Listar treinos',
    description: 'Lista treinos criados pelo personal ou atribuídos ao aluno autenticado.',
    responses: {
      200: { description: 'Lista de treinos' },
      401: { description: 'Não autenticado' },
    },
  },
});

interface WorkoutListResponseItem {
  id: number;
  name: string;
  description?: string | null;
  sort?: number;
  assignedAt?: Date;
  monthsSinceAssigned?: number;
  _count?: {
    exercises: number;
    globals: number;
  };
}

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

    const roleName = user.role?.name;
    let workouts: WorkoutListResponseItem[] = [];

    if (roleName === 'personal') {
      const personalId = await getAuthenticatedPersonalId(
        event,
        'Apenas personais podem acessar os treinos.'
      );

      workouts = await prisma.workout.findMany({
        where: {
          personalId,
        },
        select: {
          id: true,
          name: true,
          description: true,
          _count: {
            select: {
              exercises: true,
              globals: true,
            },
          },
        },
        orderBy: {
          updatedAt: 'desc',
        },
      });
    } else {
      const globalProfile =
        user.global ??
        (await prisma.global.findUnique({
          where: { userId: user.id },
          select: { id: true, personalId: true },
        }));

      if (!globalProfile) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Perfil de aluno não encontrado.',
        });
      }

      const globalWorkouts = await prisma.workout.findMany({
        where: {
          globals: {
            some: {
              globalId: globalProfile.id,
            },
          },
        },
        select: {
          id: true,
          name: true,
          globals: {
            where: {
              globalId: globalProfile.id,
            },
            select: {
              assignedAt: true,
              sort: true,
            },
          },
        },
      });

      const now = new Date();
      workouts = globalWorkouts
        .map((workout) => {
          const relation = workout.globals[0];
          const assignedAt = relation?.assignedAt;
          let monthsSinceAssigned = 0;

          if (assignedAt) {
            monthsSinceAssigned = Math.max(
              0,
              (now.getFullYear() - assignedAt.getFullYear()) * 12 +
                (now.getMonth() - assignedAt.getMonth())
            );
          }

          return {
            id: workout.id,
            name: workout.name,
            sort: relation?.sort ?? 0,
            assignedAt,
            monthsSinceAssigned,
          };
        })
        .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    }

    return {
      statusCode: 200,
      data: workouts,
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao buscar treinos.');
  }
});
