import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) });
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem vincular treinos a alunos.'
    );

    const body = await readBody(event);
    const rawWorkoutIds = body?.workoutIds ?? body?.workoutId;
    const globalId = Number(body?.globalId);

    const parsedWorkoutIds = Array.isArray(rawWorkoutIds)
      ? Array.from(new Set(rawWorkoutIds.map((id) => Number(id))))
      : [];

    const hasInvalidWorkoutId =
      parsedWorkoutIds.length === 0 ||
      parsedWorkoutIds.some((id) => !Number.isInteger(id) || id <= 0);

    if (hasInvalidWorkoutId || !Number.isInteger(globalId) || globalId <= 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Bad Request',
        message: 'Os campos `workoutIds` (lista não vazia) e `globalId` são obrigatórios.',
      });
    }

    const [workouts, global] = await Promise.all([
      prisma.workout.findMany({
        where: { id: { in: parsedWorkoutIds } },
        select: { id: true, personalId: true },
      }),
      prisma.global.findUnique({ where: { id: globalId } }),
    ]);

    if (workouts.length !== parsedWorkoutIds.length) {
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

    const existingRelations = await prisma.globalWorkout.findMany({
      where: {
        globalId,
        workoutId: { in: parsedWorkoutIds },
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
      parsedWorkoutIds.map((workoutId) =>
        prisma.globalWorkout.create({
          data: {
            workoutId,
            globalId,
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
