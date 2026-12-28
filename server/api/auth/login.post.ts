import { scryptSync, timingSafeEqual } from 'crypto';
import jwt from 'jsonwebtoken';
import type { H3Event } from 'h3';
import { loginSchema } from '#shared/schemas/auth';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import { validateBody } from '~~/server/utils/validate';

defineRouteMeta({
  openAPI: {
    tags: ['Auth'],
    summary: 'Autenticar usuário',
    description: 'Valida credenciais e grava cookies HttpOnly de sessão (accessToken e refreshToken).',
    responses: {
      200: { description: 'Login realizado com sucesso' },
      400: { description: 'Dados inválidos' },
      401: { description: 'Credenciais inválidas' },
    },
  },
});

const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7;
const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

function isPasswordValid(password: string, storedPassword: string) {
  const [salt, key] = storedPassword.split(':');

  if (!salt || !key) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: 'Senha armazenada em formato inválido.',
    });
  }

  const hashedBuffer = scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');

  if (hashedBuffer.length !== keyBuffer.length) {
    return false;
  }

  return timingSafeEqual(hashedBuffer, keyBuffer);
}

function throwInvalidCredentials(): never {
  throw createError({
    statusCode: 401,
    statusMessage: 'Unauthorized',
    message: 'Credenciais inválidas.',
  });
}

function generateTokens(event: H3Event, user: { id: number; roleId: number | null }) {
  const config = useRuntimeConfig(event);
  if (!config.jwtSecret) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Auth configuration missing',
    });
  }

  const refreshSecret = config.jwtRefreshSecret || config.jwtSecret;

  const accessToken = jwt.sign(
    { id: user.id, role: user.roleId, type: 'access' as const },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
  const refreshToken = jwt.sign(
    { id: user.id, type: 'refresh' as const },
    refreshSecret,
    { expiresIn: '30d' }
  );

  return { accessToken, refreshToken };
}

function setSessionCookies(
  event: H3Event,
  tokens: { accessToken: string; refreshToken: string },
  userName: string
) {
  const config = useRuntimeConfig(event);
  const baseOptions = {
    secure: Boolean(config.cookieSecure) && !import.meta.dev,
    sameSite: 'lax' as const,
    path: '/',
  };

  setCookie(event, 'accessToken', tokens.accessToken, {
    ...baseOptions,
    httpOnly: true,
    maxAge: SEVEN_DAYS_IN_SECONDS,
  });

  setCookie(event, 'refreshToken', tokens.refreshToken, {
    ...baseOptions,
    httpOnly: true,
    maxAge: THIRTY_DAYS_IN_SECONDS,
  });

  setCookie(event, 'userName', userName, {
    ...baseOptions,
    httpOnly: false,
    maxAge: THIRTY_DAYS_IN_SECONDS,
  });
}

export default defineEventHandler(async (event) => {
  try {
    const prisma = usePrisma(event);
    const { userName, password, personal: isPersonal } = await validateBody(event, loginSchema);

    const user = await prisma.user.findFirst({
      where: { userName },
      include: { role: true, personal: true, global: true },
    });

    if (!user || !user.password || !isPasswordValid(password, user.password)) {
      throwInvalidCredentials();
    }

    const hasExpectedProfile = isPersonal ? Boolean(user.personal) : Boolean(user.global);
    if (!hasExpectedProfile) {
      throwInvalidCredentials();
    }

    const tokens = generateTokens(event, user);
    setSessionCookies(event, tokens, user.userName);

    const { password: _, ...userWithoutPassword } = user;

    return {
      statusCode: 200,
      data: {
        ...userWithoutPassword,
        isPersonal,
      },
      message: 'Login realizado com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao realizar o login.');
  }
});
