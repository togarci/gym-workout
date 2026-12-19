import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { isValidIdList, isValidPositiveId, parseValidDate } from '~~/server/utils/validation';
import type { SetWorkoutUserBody } from '~~/server/types';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) });
const prisma = new PrismaClient({ adapter });

function validateWorkoutsAndGlobalOwnership(
  workouts: Array<{ id: number; personalId: number | null }>,
  expectedWorkoutCount: number,
  global: { personalId: number | null } | null,
  personalId: number
) {
  if (workouts.length !== expectedWorkoutCount) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Um ou mais treinos não foram encontrados.',
    });
  }

  if (workouts.some((workout) => workout.personalId !== personalId)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: 'Você não tem permissão para vincular um ou mais treinos informados.',
    });
  }

  if (!global) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Aluno (global) não encontrado.',
    });
  }

  if (global.personalId !== personalId) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: 'Você não tem permissão para vincular treinos a este aluno.',
    });
  }
}

function getDefaultEndingAt(): Date {
  const date = new Date();
  date.setMonth(date.getMonth() + 3);
  return date;
}

export default defineEventHandler(async (event) => {
  try {
    const personalId = await getAuthenticatedPersonalId(event, 'Apenas personais podem vincular treinos a alunos.');

    const body = await readBody<SetWorkoutUserBody>(event);
    const rawWorkoutIds = body?.workoutIds ?? body?.workoutId;
    const globalId = Number(body?.globalId);
    const hasEndingAt =
      body?.endingAt !== undefined &&
      body?.endingAt !== null &&
      !(typeof body.endingAt === 'string' && body.endingAt.trim() === '');
    const endingAt = hasEndingAt ? parseValidDate(body.endingAt) : getDefaultEndingAt();

    const workoutIdsArray = Array.isArray(rawWorkoutIds)
      ? Array.from(new Set(rawWorkoutIds.map((id) => Number(id))))
      : [];

    if (!isValidIdList(workoutIdsArray) || !isValidPositiveId(globalId) || !endingAt) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Bad Request',
        message:
          'Os campos `workoutIds` (lista não vazia) e `globalId` são obrigatórios, e `endingAt` (quando informado) deve ser uma data válida acima de 3 dias a partir de hoje.',
      });
    }

    const [workouts, global] = await Promise.all([
      prisma.workout.findMany({
        where: { id: { in: workoutIdsArray } },
        select: { id: true, personalId: true },
      }),
      prisma.global.findUnique({ where: { id: globalId } }),
    ]);

    validateWorkoutsAndGlobalOwnership(workouts, workoutIdsArray.length, global, personalId);

    const existingRelations = await prisma.globalWorkout.findMany({
      where: {
        globalId,
        workoutId: { in: workoutIdsArray },
      },
      select: {
        workoutId: true,
        workout: {
          select: { name: true },
        },
      },
    });

    if (existingRelations.length > 0) {
      const names = existingRelations.map((rel) => rel.workout.name).join(', ');
      throw createError({
        statusCode: 409,
        statusMessage: 'Conflict',
        message:
          existingRelations.length === 1
            ? `O treino "${names}" já está vinculado a este aluno.`
            : `Os treinos (${names}) já estão vinculados a este aluno.`,
      });
    }

    const globalWorkouts = await prisma.$transaction(
      workoutIdsArray.map((workoutId) =>
        prisma.globalWorkout.create({
          data: {
            workoutId,
            globalId,
            endingAt,
          },
          include: {
            workout: true,
            global: true,
          },
        })
      )
    );

    return {
      statusCode: 201,
      data: globalWorkouts,
      message:
        globalWorkouts.length === 1
          ? 'Treino vinculado ao aluno com sucesso.'
          : 'Treinos vinculados ao aluno com sucesso.',
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    if (error.code === 'P2002') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Conflict',
        message: 'Um ou mais treinos já estão vinculados a este aluno.',
      });
    }

    console.error('Error assigning workouts to global user:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Erro interno ao vincular os treinos ao aluno.',
    });
  }
});
