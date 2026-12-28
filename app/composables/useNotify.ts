import { useNuxtApp } from '#app';

export function useNotify() {
  const nuxtApp = useNuxtApp();

  function success(message: string) {
    if (import.meta.client) {
      nuxtApp.$toast?.success(message);
    }
  }

  function error(message: string) {
    if (import.meta.client) {
      nuxtApp.$toast?.error(message);
    }
  }

  function info(message: string) {
    if (import.meta.client) {
      nuxtApp.$toast?.info(message);
    }
  }

  return {
    success,
    error,
    info,
  };
}
