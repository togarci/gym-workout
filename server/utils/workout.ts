import type { H3Event } from 'h3';
import { usePrisma } from '~~/server/utils/prisma';

export async function validateWorkoutOwnership(
  event: H3Event,
  workoutId: number,
  personalId: number,
  forbiddenMessage = 'Você não tem permissão para modificar este treino.'
) {
  const prisma = usePrisma(event);
  const workout = await prisma.workout.findUnique({
    where: { id: workoutId },
  });

  if (!workout) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Treino não encontrado.',
    });
  }

  if (workout.personalId !== personalId) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: forbiddenMessage,
    });
  }

  return workout;
}
