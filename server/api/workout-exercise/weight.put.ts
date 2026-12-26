import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { UpdateWorkoutExerciseWeightBody } from '~~/server/types';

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

    const body = await readBody<UpdateWorkoutExerciseWeightBody>(event);
    const id = Number(body?.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Bad Request',
        message: 'ID do exercício no treino inválido.',
      });
    }

    const existing = await prisma.workoutExercise.findUnique({
      where: { id },
      include: {
        workout: {
          select: {
            personalId: true,
            globals: {
              select: {
                global: {
                  select: { userId: true },
                },
              },
            },
          },
        },
      },
    });

    if (!existing) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Exercício do treino não encontrado.',
      });
    }

    if (user.role?.name === 'personal') {
      const personal = await prisma.personal.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });

      if (!personal || personal.id !== existing.workout.personalId) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para atualizar este exercício.',
        });
      }
    } else {
      const isAssignedToStudent = existing.workout.globals.some(
        (item) => item.global.userId === user.id
      );

      if (!isAssignedToStudent) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'Você não tem permissão para atualizar este exercício.',
        });
      }
    }

    const trimmedWeight =
      body.weight !== undefined && body.weight !== null ? String(body.weight).trim() : '';

    const updatedExercise = await prisma.workoutExercise.update({
      where: { id },
      data: {
        weight: trimmedWeight || null,
      },
    });

    return {
      statusCode: 200,
      data: updatedExercise,
      message: 'Peso atualizado com sucesso.',
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    console.error('Error updating workout exercise weight:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Erro interno ao atualizar o peso do exercício.',
    });
  }
});
