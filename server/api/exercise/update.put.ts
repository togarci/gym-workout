import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { UpdateExerciseBody } from '~~/server/types';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) } as any);
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody<UpdateExerciseBody>(event);

    const { id, name, muscleGroup } = body;

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Bad Request',
        message: 'O ID do exercício é obrigatório para atualização.',
      });
    }

    const updateData: { name?: string; muscleGroup?: string | null } = {};
    if (name !== undefined) {
      const trimmedName = name.trim();
      if (!trimmedName) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Bad Request',
          message: 'Nome do exercício é obrigatório.',
        });
      }
      updateData.name = trimmedName;
    }
    if (muscleGroup !== undefined) {
      updateData.muscleGroup = muscleGroup?.trim() || null;
    }

    const exercise = await prisma.exercise.update({
      where: { id },
      data: updateData,
    });

    return {
      statusCode: 200,
      data: exercise,
      message: 'Exercício atualizado com sucesso.',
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

    if (error?.code === 'P2025') {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Exercício não encontrado.',
      });
    }

    console.error('Error updating exercise:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Erro interno ao atualizar o exercício.',
    });
  }
});
