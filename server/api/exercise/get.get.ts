import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { GetExercisesQuery } from '~~/server/types';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) } as any);
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery<GetExercisesQuery>(event);
    const name = query.name;

    let exercises;

    if (name) {
      exercises = await prisma.exercise.findMany({
        where: {
          name: {
            contains: name,
            mode: 'insensitive',
          },
        },
      });
    } else {
      exercises = await prisma.exercise.findMany();
    }

    if (!exercises || exercises.length === 0) {
      return createError({
        statusCode: 404,
        statusMessage: 'Exercises not found',
      });
    }

    return {
      statusCode: 200,
      data: exercises,
    };
  } catch (error) {
    console.error('Error fetching exercises:', error);
    return createError({
      statusCode: 500,
      statusMessage: 'Internal server error while fetching exercises.',
    });
  }
});
