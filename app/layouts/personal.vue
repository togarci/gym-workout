<script lang="ts" setup>
import { computed } from 'vue';
import { useUserStore } from '~/stores/user/index';
import { logoutUser } from '~/services/auth';
import type { PersonalNavKey } from '~/components/personal/PersonalSidebar/index.vue';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || 'Personal';
});

const activeNav = computed<PersonalNavKey>(() => {
  const path = route.path || '';
  if (path.includes('/workout')) return 'workouts';
  if (path.includes('/exercise')) return 'exercises';
  return 'students';
});

function handleSelectNav(key: PersonalNavKey) {
  const basePath = `/personal/${userName.value}`;
  if (key === 'students') {
    router.push(basePath);
  } else if (key === 'workouts') {
    router.push(`${basePath}/workout`);
  } else if (key === 'exercises') {
    router.push(`${basePath}/exercise`);
  }
}

async function logout() {
  try {
    await logoutUser();
  } catch (err) {
    console.error('Error during logout:', err);
  } finally {
    userStore.clearUser();
    const userNameCookie = useCookie<string | null>('userName');
    userNameCookie.value = null;
    router.push('/auth/signIn');
  }
}
</script>

<template>
  <div class="flex px-5 py-6 md:py-10 min-h-screen items-center flex-col gap-6">
    <ThemeToggle />

    <PersonalSidebar
      :userName="userName"
      :activeItem="activeNav"
      @select="handleSelectNav"
      @logout="logout"
    />

    <main class="flex-1 flex flex-col w-full max-w-admin mx-auto gap-6">
      <slot />
    </main>
  </div>
</template>
