import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { GetExercisesQuery } from '~~/server/types';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) } as any);
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery<GetExercisesQuery>(event);
    const name = query.name?.trim();
    const user = event.context.user;

    let personalId: number | null = null;
    if (user?.role?.name === 'personal') {
      const personal = await prisma.personal.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });
      personalId = personal?.id ?? null;
    }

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

    if (!exercises || exercises.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Exercises not found',
      });
    }

    return {
      statusCode: 200,
      data: exercises,
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    console.error('Error fetching exercises:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error while fetching exercises.',
    });
  }
});
