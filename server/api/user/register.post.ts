import { scryptSync, randomBytes } from 'crypto';
import { registerUserSchema } from '#shared/schemas/user';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['User'],
    summary: 'Registrar conta de personal',
    description: 'Cria uma nova conta com perfil de personal trainer.',
    responses: {
      201: { description: 'Personal registrado com sucesso' },
      400: { description: 'Dados inválidos' },
      409: { description: 'userName ou email já existe' },
    },
  },
});

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { userName, email, password, name } = await validateBody(event, registerUserSchema);

    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    const hashedPassword = `${salt}:${hash}`;

    const newUser = await prisma.user.create({
      data: {
        userName,
        email,
        password: hashedPassword,
        role: {
          connect: {
            name: 'personal',
          },
        },
        personal: {
          create: { name },
        },
      },
      include: { personal: true },
    });

    const { password: _, ...userWithoutPassword } = newUser;
    setResponseStatus(event, 201);
    return userWithoutPassword;
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao registrar o usuário.', {
      conflictMessage: 'Um usuário com este `userName` ou `email` já existe.',
    });
  }
});
