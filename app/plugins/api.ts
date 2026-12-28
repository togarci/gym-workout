import { defineNuxtPlugin, navigateTo, useCookie, useRequestHeaders } from '#app';
import { useUserStore } from '~/stores/user';

const PUBLIC_AUTH_ROUTES = ['/api/auth/login', '/api/user/register', '/api/auth/revalidate'];

export default defineNuxtPlugin((nuxtApp) => {
  const ssrHeaders = import.meta.server ? useRequestHeaders(['cookie']) : undefined;

  const api = $fetch.create({
    credentials: 'include',
    onRequest({ options }) {
      if (import.meta.server && ssrHeaders?.cookie) {
        const headers = new Headers(options.headers as HeadersInit | undefined);
        if (!headers.has('cookie')) {
          headers.set('cookie', ssrHeaders.cookie);
        }
        options.headers = headers;
      }
    },
    async onResponseError({ request, response, options }) {
      const url = typeof request === 'string' ? request : request.url;
      const isPublicAuthRoute = PUBLIC_AUTH_ROUTES.some((route) => url.includes(route));
      const retryFlag = (options as { _retry?: boolean })._retry;

      if (response.status !== 401 || isPublicAuthRoute || retryFlag || import.meta.server) {
        return;
      }

      try {
        await $fetch('/api/auth/revalidate', {
          method: 'GET',
          credentials: 'include',
        });
      } catch {
        await nuxtApp.runWithContext(async () => {
          const userStore = useUserStore();
          userStore.clearUser();
          const userNameCookie = useCookie<string | null>('userName');
          userNameCookie.value = null;
          await navigateTo('/auth/signIn');
        });
      }
    },
  });

  return {
    provide: {
      api,
    },
  };
});
