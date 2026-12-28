import { registerExerciseSchema } from '#shared/schemas/exercise';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['Exercise'],
    summary: 'Cadastrar exercício',
    description: 'Cadastra um novo exercício no catálogo (apenas personal).',
    responses: {
      201: { description: 'Exercício cadastrado com sucesso' },
      400: { description: 'Dados inválidos' },
      409: { description: 'Exercício com este nome já existe' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { name, muscleGroup } = await validateBody(event, registerExerciseSchema);

    const exercise = await prisma.exercise.create({
      data: {
        name,
        muscleGroup,
      },
    });

    setResponseStatus(event, 201);

    return {
      statusCode: 201,
      data: exercise,
      message: 'Exercício cadastrado com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao cadastrar o exercício.', {
      conflictMessage: 'Já existe um exercício cadastrado com este nome.',
    });
  }
});
