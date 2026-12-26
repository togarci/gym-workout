import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ref } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { useLogout } from './useLogout';
import { logoutUser } from '~/services/auth';
import { useUserStore } from '~/stores/user/index';
import { useWorkoutStore } from '~/stores/workout/index';

const { pushMock, cookieRef } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  cookieRef: { value: 'togarci' as string | null },
}));

mockNuxtImport('useRouter', () => () => ({ push: pushMock }));
mockNuxtImport('useCookie', () => () => ref(cookieRef.value));

vi.mock('~/services/auth', () => ({
  logoutUser: vi.fn(),
}));

describe('useLogout', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('deve limpar userStore, workoutStore e redirecionar para /auth/signIn', async () => {
    vi.mocked(logoutUser).mockResolvedValue({ statusCode: 200, message: 'ok' });

    const userStore = useUserStore();
    const workoutStore = useWorkoutStore();
    userStore.setUser({ id: 1, userName: 'togarci', email: 't@e.com' } as any);
    workoutStore.workouts = [{ id: 1, name: 'Treino A', exercises: [] }];

    const { logout } = useLogout();
    await logout();

    expect(logoutUser).toHaveBeenCalledTimes(1);
    expect(userStore.user).toBeNull();
    expect(workoutStore.workouts).toEqual([]);
    expect(pushMock).toHaveBeenCalledWith('/auth/signIn');
  });
});
