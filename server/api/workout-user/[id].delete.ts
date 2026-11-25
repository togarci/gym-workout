import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { getParamId } from '~~/server/utils/params';

const config = useRuntimeConfig();

const adapter = new PrismaPg({ connectionString: String(config.public.databaseUrl) });
const prisma = new PrismaClient({ adapter });

export default defineEventHandler(async (event) => {
  try {
    const id = getParamId(event, 'O ID do vínculo do treino é obrigatório.');

    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem desvincular treinos de alunos.'
    );

    const globalWorkout = await prisma.globalWorkout.findUnique({
      where: { id },
      include: {
        workout: {
          select: { personalId: true },
        },
        global: {
          select: { personalId: true },
        },
      },
    });

    if (!globalWorkout) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Not Found',
        message: 'Vínculo de treino com o aluno não encontrado.',
      });
    }

    if (
      globalWorkout.workout.personalId !== personalId ||
      globalWorkout.global.personalId !== personalId
    ) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
        message: 'Você não tem permissão para desvincular este treino.',
      });
    }

    await prisma.globalWorkout.delete({
      where: { id },
    });

    return {
      statusCode: 200,
      message: 'Treino desvinculado do aluno com sucesso.',
    };
  } catch (error: any) {
    if (error.statusCode) throw error;

    console.error('Error deleting workout-user relation:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Erro interno ao desvincular o treino do aluno.',
    });
  }
});
