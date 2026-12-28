import { registerWorkoutSchema } from '#shared/schemas/workout';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['Workout'],
    summary: 'Cadastrar treino',
    description: 'Cria um novo treino com seus exercícios (apenas personal).',
    responses: {
      201: { description: 'Treino cadastrado com sucesso' },
      400: { description: 'Dados inválidos' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem cadastrar treinos.'
    );
    const { name, description, exercises } = await validateBody(event, registerWorkoutSchema);

    const workout = await prisma.workout.create({
      data: {
        name,
        personalId,
        description,
        exercises: {
          create: exercises.map((ex, index) => ({
            exerciseId: ex.exerciseId,
            sets: ex.sets,
            reps: ex.reps,
            restTime: ex.restTime,
            order: ex.order ?? index,
            observation: ex.observation,
            tags: ex.tags,
          })),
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

    setResponseStatus(event, 201);

    return {
      statusCode: 201,
      data: workout,
      message: 'Workout registered successfully.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao cadastrar o treino.');
  }
});
