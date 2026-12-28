import jwt from 'jsonwebtoken';
import { matchesApiRoute, publicRoutes, roleRoutes } from '~~/server/config/auth.config';
import { usePrisma } from '~~/server/utils/prisma';
import type { JwtTokenPayload } from '~~/server/types/auth';

function isValidAccessPayload(payload: unknown): payload is JwtTokenPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    typeof (payload as JwtTokenPayload).id === 'number' &&
    (payload as JwtTokenPayload).type === 'access'
  );
}

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event);
  const pathname = url.pathname;

  // Fast-path: apenas rotas /api/* passam pelo middleware de autenticação
  if (!pathname.startsWith('/api/')) {
    return;
  }

  const method = event.method;
  const isPublic = publicRoutes.some((route) => matchesApiRoute(pathname, method, route));

  if (isPublic) {
    return;
  }

  const config = useRuntimeConfig(event);
  if (!config.jwtSecret) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Auth configuration missing',
    });
  }

  const token = getCookie(event, 'accessToken');

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Token de autenticação não fornecido.',
    });
  }

  let decoded: unknown;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Token de autenticação inválido ou expirado.',
    });
  }

  if (!isValidAccessPayload(decoded)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Token de autenticação inválido.',
    });
  }

  const prisma = usePrisma(event);
  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      userName: true,
      email: true,
      roleId: true,
      role: { select: { id: true, name: true } },
      personal: { select: { id: true } },
      global: { select: { id: true, personalId: true } },
    },
  });

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Usuário não encontrado ou sessão inválida.',
    });
  }

  const matchedRoleRoute = roleRoutes.find((route) => matchesApiRoute(pathname, method, route));

  if (matchedRoleRoute) {
    const userRoleName = user.role?.name;
    if (!userRoleName || !matchedRoleRoute.roles.includes(userRoleName)) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
        message: 'Você não possui permissão para acessar esta rota.',
      });
    }
  }

  event.context.user = user;
});
