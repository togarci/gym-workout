import jwt from 'jsonwebtoken';
import { handleApiError } from '~~/server/utils/errors';
import { usePrisma } from '~~/server/utils/prisma';
import type { JwtTokenPayload } from '~~/server/types/auth';

defineRouteMeta({
  openAPI: {
    tags: ['Auth'],
    summary: 'Revalidar sessão',
    description: 'Renova os cookies HttpOnly accessToken e refreshToken a partir do refreshToken atual.',
    responses: {
      200: { description: 'Sessão renovada com sucesso' },
      401: { description: 'Refresh token ausente ou inválido' },
    },
  },
});

function isValidRefreshPayload(payload: unknown): payload is JwtTokenPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    typeof (payload as JwtTokenPayload).id === 'number' &&
    (payload as JwtTokenPayload).type === 'refresh'
  );
}

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig(event);
    if (!config.jwtSecret) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Auth configuration missing',
      });
    }

    const refreshTokenInput = getCookie(event, 'refreshToken');

    if (!refreshTokenInput) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Refresh token não fornecido.',
      });
    }

    const refreshSecret = config.jwtRefreshSecret || config.jwtSecret;
    let decoded: unknown;
    try {
      decoded = jwt.verify(refreshTokenInput, refreshSecret);
    } catch {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Refresh token inválido ou expirado.',
      });
    }

    if (!isValidRefreshPayload(decoded)) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Refresh token inválido.',
      });
    }

    const prisma = usePrisma(event);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { role: true, personal: true, global: true },
    });

    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Usuário não encontrado ou sessão inválida.',
      });
    }

    const { password: _, ...userWithoutPassword } = user;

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

    const secure = Boolean(config.cookieSecure) && !import.meta.dev;

    setCookie(event, 'accessToken', accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    setCookie(event, 'refreshToken', refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    });

    setCookie(event, 'userName', user.userName, {
      httpOnly: false,
      secure,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    });

    return {
      statusCode: 200,
      data: userWithoutPassword,
      message: 'Token atualizado com sucesso.',
    };
  } catch (error: unknown) {
    handleApiError(error, 'Erro interno ao atualizar o token.');
  }
});
