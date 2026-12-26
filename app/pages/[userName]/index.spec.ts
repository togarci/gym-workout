import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import StudentHomePage from './index.vue';
import { useWorkoutStore } from '~/stores/workout/index';

const { pushMock } = vi.hoisted(() => ({ pushMock: vi.fn() }));

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-router')>();
  return {
    ...actual,
    useRoute: () => ({ params: { userName: 'togarci' } }),
    useRouter: () => ({ push: pushMock }),
  };
});

mockNuxtImport('useCookie', () => () => ref('dark'));

vi.mock('~/services/auth', () => ({
  logoutUser: vi.fn(),
}));

describe('StudentHomePage', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    localStorage.clear();

    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkouts').mockResolvedValue();
  });

  it('deve renderizar a saudação ao aluno e o botão fixo de alternância de tema', async () => {
    const wrapper = mount(StudentHomePage, {
      global: {
        stubs: {
          SelectWorkout: true,
          SunSVG: true,
          MoonSVG: true,
        },
      },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('Olá, togarci');
    expect(wrapper.find('[data-testId="theme-toggle-button"]').exists()).toBe(true);
  });
});
