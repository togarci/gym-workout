import { setWorkoutUserSchema } from '#shared/schemas/workout-user';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['WorkoutUser'],
    summary: 'Vincular treinos a aluno',
    description: 'Associa um ou mais treinos do personal a um aluno (global).',
    responses: {
      201: { description: 'Treinos vinculados com sucesso' },
      400: { description: 'Dados inválidos' },
      403: { description: 'Sem permissão' },
      404: { description: 'Treino ou aluno não encontrado' },
      409: { description: 'Treino já vinculado ao aluno' },
    },
  },
});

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

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem vincular treinos a alunos.'
    );

    const { globalId, workoutIds, endingAt } = await validateBody(event, setWorkoutUserSchema);

    const [workouts, global] = await Promise.all([
      prisma.workout.findMany({
        where: { id: { in: workoutIds } },
        select: { id: true, personalId: true },
      }),
      prisma.global.findUnique({ where: { id: globalId } }),
    ]);

    validateWorkoutsAndGlobalOwnership(workouts, workoutIds.length, global, personalId);

    const existingRelations = await prisma.globalWorkout.findMany({
      where: {
        globalId,
        workoutId: { in: workoutIds },
      },
      select: {
        workoutId: true,
        workout: {
          select: { name: true },
        },
      },
    });

    if (existingRelations.length > 0) {
      const existingNames = existingRelations.map((rel) => rel.workout.name);
      const names = existingNames.join(', ');
      throw createError({
        statusCode: 409,
        statusMessage: 'Conflict',
        message:
          existingNames.length === 1
            ? `O treino "${names}" já está vinculado a este aluno.`
            : `Os treinos (${names}) já estão vinculados a este aluno.`,
        data: { code: 'WORKOUT_ALREADY_ASSIGNED', existingWorkouts: existingNames },
      });
    }

    const globalWorkouts = await prisma.$transaction(
      workoutIds.map((workoutId, index) =>
        prisma.globalWorkout.create({
          data: {
            workoutId,
            globalId,
            sort: index,
            endingAt,
          },
          include: {
            workout: true,
            global: true,
          },
        })
      )
    );

    setResponseStatus(event, 201);

    return {
      statusCode: 201,
      data: globalWorkouts,
      message:
        globalWorkouts.length === 1
          ? 'Treino vinculado ao aluno com sucesso.'
          : 'Treinos vinculados ao aluno com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao vincular os treinos ao aluno.', {
      conflictMessage: 'Um ou mais treinos já estão vinculados a este aluno.',
    });
  }
});
