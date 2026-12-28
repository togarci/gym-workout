import type { Prisma } from '~~/server/generated/prisma/client';
import { updateExerciseSchema } from '#shared/schemas/exercise';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['Exercise'],
    summary: 'Atualizar exercício',
    description: 'Atualiza nome ou grupo muscular de um exercício (apenas personal).',
    responses: {
      200: { description: 'Exercício atualizado com sucesso' },
      400: { description: 'Dados inválidos' },
      404: { description: 'Exercício não encontrado' },
      409: { description: 'Exercício com este nome já existe' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { id, name, muscleGroup } = await validateBody(event, updateExerciseSchema);

    const updateData: Prisma.ExerciseUpdateInput = {};
    if (name !== undefined) updateData.name = name;
    if (muscleGroup !== undefined) updateData.muscleGroup = muscleGroup;

    const exercise = await prisma.exercise.update({
      where: { id },
      data: updateData,
    });

    return {
      statusCode: 200,
      data: exercise,
      message: 'Exercício atualizado com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao atualizar o exercício.', {
      conflictMessage: 'Já existe um exercício cadastrado com este nome.',
      notFoundMessage: 'Exercício não encontrado.',
    });
  }
});
