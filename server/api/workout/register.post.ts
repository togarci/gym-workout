import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import type { RegisterWorkoutBody } from '~~/server/types';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) } as any);
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem cadastrar treinos.'
    );

    const body = await readBody<RegisterWorkoutBody>(event);

    const { name, description, exercises } = body;

    if (!name?.trim()) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Bad Request',
        message: 'O nome do treino é obrigatório.',
      });
    }

    const workout = await prisma.workout.create({
      data: {
        name: name.trim(),
        personalId,
        description,
        exercises: {
          create: exercises?.map((ex, index) => ({
            exerciseId: ex.exerciseId,
            sets: ex.sets ?? 3,
            reps: ex.reps ?? '10',
            restTime: ex.restTime,
            order: ex.order ?? index,
            observation: ex.observation,
            tags: ex.tags ?? [],
          })) || [],
        },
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
      },
    });

    return {
      statusCode: 201,
      data: workout,
      message: 'Workout registered successfully.',
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    console.error('Error registering workout:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error while registering the workout.',
    });
  }
});
