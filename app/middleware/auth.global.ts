import { useUserStore } from '~/stores/user';

export default defineNuxtRouteMiddleware((to) => {
  const userName = useCookie<string | null>('userName');
  const userStore = useUserStore();

  const homePath = userName.value
    ? userStore.isPersonal
      ? `/personal/${userName.value}`
      : `/${userName.value}`
    : '/auth/signIn';

  if (to.matched.length === 0) {
    if (userName.value && !to.path.includes(userName.value)) {
      return navigateTo(homePath);
    }
    return navigateTo('/auth/signIn');
  }

  if (to.params.userName && to.params.userName !== userName.value) {
    return navigateTo(homePath);
  }
});
