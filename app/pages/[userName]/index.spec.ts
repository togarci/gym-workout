import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ref } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import StudentHomePage from './index.vue';
import { useWorkoutStore } from '~/stores/workout/index';
import { logoutUser } from '~/services/auth';

const { pushMock, routeMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  routeMock: { params: { userName: 'togarci' } },
}));

mockNuxtImport('useRoute', () => () => routeMock);
mockNuxtImport('useRouter', () => () => ({ push: pushMock }));
mockNuxtImport('useCookie', () => () => ref('dark'));

vi.mock('~/services/auth', () => ({
  logoutUser: vi.fn(),
}));

describe('StudentHomePage', () => {
  const NuxtLinkStub = {
    template: '<a :href="href"><slot /></a>',
    props: ['href'],
  };

  const mountPage = async () => {
    const wrapper = mount(StudentHomePage, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          FitSVG: true,
          CheckboxSVG: true,
          SunSVG: true,
          MoonSVG: true,
        },
      },
    });
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('deve renderizar saudação, botão de tema e lista de treinos destacando o Treino de Hoje', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkouts').mockImplementation(async () => {
      workoutStore.workouts = [
        { id: 1, name: 'Treino A', exercises: [], monthsSinceAssigned: 2 },
        { id: 2, name: 'Treino B', exercises: [], monthsSinceAssigned: 2 },
      ];
    });

    localStorage.setItem('workoutData:togarci', JSON.stringify([1]));

    const wrapper = await mountPage();

    expect(wrapper.text()).toContain('Olá, togarci');
    expect(wrapper.find('[data-testId="theme-toggle-button"]').exists()).toBe(true);
    expect(wrapper.findAll('[data-testId="select-workout-card"]').length).toBe(2);
    expect(wrapper.text()).toContain('Treino de Hoje');
    expect(wrapper.text()).toContain('Concluído');
    expect(wrapper.find('[data-testId="student-workouts-count"]').text()).toBe('Treinos: 2');
  });

  it('deve resetar o ciclo após carregar os treinos quando todos já estiverem concluídos', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkouts').mockImplementation(async () => {
      workoutStore.workouts = [
        { id: 1, name: 'Treino A', exercises: [] },
        { id: 2, name: 'Treino B', exercises: [] },
      ];
    });

    localStorage.setItem('workoutData:togarci', JSON.stringify([1, 2]));

    const wrapper = await mountPage();

    expect(localStorage.getItem('workoutData:togarci')).toBeNull();
    expect(wrapper.text()).not.toContain('Concluído');
  });

  it('deve exibir estado vazio quando não houver treinos atribuídos', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkouts').mockResolvedValue();

    const wrapper = await mountPage();

    expect(wrapper.find('[data-testId="student-workouts-empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Nenhum treino encontrado');
  });

  it('deve realizar logout ao clicar no botão Sair', async () => {
    vi.mocked(logoutUser).mockResolvedValue({ statusCode: 200, message: 'ok' });

    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkouts').mockResolvedValue();

    const wrapper = await mountPage();

    await wrapper.find('[data-testId="student-logout-button"]').trigger('click');
    await flushPromises();

    expect(logoutUser).toHaveBeenCalledTimes(1);
    expect(pushMock).toHaveBeenCalledWith('/auth/signIn');
  });
});
