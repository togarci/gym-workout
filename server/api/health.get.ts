defineRouteMeta({
  openAPI: {
    tags: ['System'],
    summary: 'Health check',
    description: 'Verifica se o servidor da API está operacional.',
    responses: {
      200: { description: 'Serviço operacional' },
    },
  },
});

export default defineEventHandler(() => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };
});
