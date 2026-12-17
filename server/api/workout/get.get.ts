import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) } as any);
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const user = event.context.user;

    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Usuário não autenticado.',
      });
    }

    const roleName = user.role?.name;
    let workouts: {
      id: number;
      name: string;
      description?: string | null;
      assignedAt?: Date;
      monthsSinceAssigned?: number;
      _count?: {
        exercises: number;
        globals: number;
      };
    }[] = [];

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
      const globalProfile = await prisma.global.findUnique({
        where: { userId: user.id },
      });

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
            },
          },
        },
      });

      const now = new Date();
      workouts = globalWorkouts.map((workout) => {
        const assignedAt = workout.globals[0]?.assignedAt;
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
          assignedAt,
          monthsSinceAssigned,
        };
      });
    }

    if (!workouts || workouts.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Workouts not found',
      });
    }

    return {
      statusCode: 200,
      data: workouts,
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    console.error('Error fetching workouts:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error while fetching workouts.',
    });
  }
});
