import type { Prisma } from '~~/server/generated/prisma/client';
import { idParamSchema } from '#shared/schemas/common';
import { updateWorkoutSchema } from '#shared/schemas/workout';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody, validateParams } from '~~/server/utils/validate';
import { validateWorkoutOwnership } from '~~/server/utils/workout';

defineRouteMeta({
  openAPI: {
    tags: ['Workout'],
    summary: 'Atualizar treino',
    description: 'Atualiza dados e exercícios de um treino, preservando cargas registradas pelos alunos.',
    responses: {
      200: { description: 'Treino atualizado com sucesso' },
      400: { description: 'Dados inválidos' },
      403: { description: 'Sem permissão' },
      404: { description: 'Treino não encontrado' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { id } = await validateParams(event, idParamSchema);
    const { name, description, exercises } = await validateBody(event, updateWorkoutSchema);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personal podem editar treinos'
    );

    await validateWorkoutOwnership(
      event,
      id,
      personalId,
      'Você não tem permissão para atualizar este treino.'
    );

    const updateData: Prisma.WorkoutUpdateInput = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;

    if (exercises) {
      const existingExercises = await prisma.workoutExercise.findMany({
        where: { workoutId: id },
        select: { exerciseId: true, weight: true },
      });
      const existingWeights = new Map<number, string | null>();
      for (const existing of existingExercises) {
        if (existing.weight !== null && !existingWeights.has(existing.exerciseId)) {
          existingWeights.set(existing.exerciseId, existing.weight);
        }
      }

      updateData.exercises = {
        deleteMany: {},
        create: exercises.map((ex, index) => ({
          exerciseId: ex.exerciseId,
          sets: ex.sets,
          reps: ex.reps,
          restTime: ex.restTime,
          order: ex.order ?? index,
          observation: ex.observation,
          weight: existingWeights.get(ex.exerciseId) ?? null,
          tags: ex.tags,
        })),
      };
    }

    const updatedWorkout = await prisma.workout.update({
      where: { id },
      data: updateData,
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
      statusCode: 200,
      data: updatedWorkout,
      message: 'Workout updated successfully.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao atualizar o treino.');
  }
});
