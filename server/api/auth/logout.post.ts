defineRouteMeta({
  openAPI: {
    tags: ['Auth'],
    summary: 'Encerrar sessão',
    description: 'Remove cookies de autenticação (accessToken, refreshToken e userName).',
    responses: {
      200: { description: 'Logout realizado com sucesso' },
    },
  },
});

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);
  const cookieOptions = {
    path: '/',
    sameSite: 'lax' as const,
    secure: Boolean(config.cookieSecure) && !import.meta.dev,
  };

  deleteCookie(event, 'accessToken', cookieOptions);
  deleteCookie(event, 'refreshToken', cookieOptions);
  deleteCookie(event, 'userName', cookieOptions);

  return {
    statusCode: 200,
    message: 'Logout realizado com sucesso.',
  };
});
