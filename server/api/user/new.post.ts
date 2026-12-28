import { scryptSync, randomBytes } from 'crypto';
import { createUserSchema } from '#shared/schemas/user';
import { getAuthenticatedPersonalId } from '~~/server/utils/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['User'],
    summary: 'Cadastrar aluno (global)',
    description: 'Cria um novo aluno vinculado ao personal autenticado.',
    responses: {
      201: { description: 'Aluno cadastrado com sucesso' },
      400: { description: 'Dados inválidos' },
      409: { description: 'userName ou email já existe' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const personalId = await getAuthenticatedPersonalId(
      event,
      'Apenas personais podem cadastrar usuários.'
    );
    const { userName, email, password, name } = await validateBody(event, createUserSchema);

    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    const hashedPassword = `${salt}:${hash}`;

    const newUser = await prisma.user.create({
      data: {
        userName,
        email,
        password: hashedPassword,
        role: { connect: { name: 'global' } },
        global: {
          create: { name, personalId },
        },
      },
      include: { global: true },
    });

    const { password: _, ...userWithoutPassword } = newUser;
    setResponseStatus(event, 201);
    return userWithoutPassword;
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao cadastrar o usuário.', {
      conflictMessage: 'Um usuário com este `userName` ou `email` já existe.',
    });
  }
});
