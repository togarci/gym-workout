import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { RegisterExerciseBody } from '~~/server/types';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) } as any);
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody<RegisterExerciseBody>(event);

    const trimmedName = body.name?.trim();
    const trimmedMuscleGroup = body.muscleGroup?.trim() || null;

    if (!trimmedName) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Bad Request',
        message: 'Nome do exercício é obrigatório.',
      });
    }

    const exercise = await prisma.exercise.create({
      data: {
        name: trimmedName,
        muscleGroup: trimmedMuscleGroup,
      },
    });

    return {
      statusCode: 201,
      data: exercise,
      message: 'Exercício cadastrado com sucesso.',
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    if (error?.code === 'P2002') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Conflict',
        message: 'Já existe um exercício cadastrado com este nome.',
      });
    }

    console.error('Error registering exercise:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Erro interno ao cadastrar o exercício.',
    });
  }
});
