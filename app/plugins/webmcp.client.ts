import { defineNuxtPlugin, navigateTo } from '#app';
import type { WebMcpToolDefinition } from '~/types/webmcp';

function sanitizeToolError(fallback: string): { ok: false; error: string } {
  return { ok: false, error: fallback };
}

export default defineNuxtPlugin(() => {
  if (!import.meta.client || typeof navigator === 'undefined' || !navigator.modelContext) {
    return;
  }

  const tools: WebMcpToolDefinition[] = [
    {
      name: 'navigate_to_sign_in',
      description: 'Navega para a tela de login do Gym Workout.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      async execute() {
        await navigateTo('/auth/signIn');
        return { ok: true, route: '/auth/signIn' };
      },
    },
    {
      name: 'navigate_to_personal_signup',
      description: 'Navega para a tela de cadastro de personal trainer.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      async execute() {
        await navigateTo('/personal/auth/signUp');
        return { ok: true, route: '/personal/auth/signUp' };
      },
    },
    {
      name: 'list_workouts',
      description: 'Lista os treinos do usuário autenticado na sessão atual.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      async execute() {
        try {
          const response = await $fetch('/api/workout/get', { credentials: 'include' });
          return { ok: true, data: response };
        } catch {
          return sanitizeToolError('Não foi possível listar os treinos (verifique se está autenticado).');
        }
      },
    },
    {
      name: 'list_exercises',
      description: 'Lista o catálogo de exercícios para o usuário autenticado.',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Filtro opcional pelo nome do exercício.',
          },
        },
      },
      async execute(input) {
        try {
          const name = typeof input.name === 'string' && input.name.trim() ? input.name.trim() : undefined;
          const response = await $fetch('/api/exercise/get', {
            credentials: 'include',
            query: name ? { name } : undefined,
          });
          return { ok: true, data: response };
        } catch {
          return sanitizeToolError('Não foi possível listar os exercícios (verifique se está autenticado).');
        }
      },
    },
  ];

  const modelContext = navigator.modelContext;
  if (typeof modelContext.registerTool === 'function') {
    for (const tool of tools) {
      modelContext.registerTool(tool);
    }
  } else if (typeof modelContext.provideContext === 'function') {
    modelContext.provideContext({ tools });
  }
});
