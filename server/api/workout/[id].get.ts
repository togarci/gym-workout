import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { getParamId } from '~~/server/utils/params';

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

    const id = getParamId(event, 'ID do treino inválido.');

    const workout = await prisma.workout.findUnique({
      where: {
        id,
      },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
        globals: {
          select: {
            global: {
              select: { userId: true },
            },
          },
        },
      },
    });

    if (!workout) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Treino não encontrado.',
      });
    }

    if (user.role?.name === 'personal') {
      const personal = await prisma.personal.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });

      if (!personal || personal.id !== workout.personalId) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para acessar este treino.',
        });
      }
    } else {
      const isAssignedToStudent = workout.globals.some((item) => item.global.userId === user.id);

      if (!isAssignedToStudent) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para acessar este treino.',
        });
      }
    }

    const { globals: _globals, ...workoutData } = workout;

    return {
      statusCode: 200,
      data: workoutData,
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    console.error('Error fetching workout by ID:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Erro interno ao buscar o treino.',
    });
  }
});
