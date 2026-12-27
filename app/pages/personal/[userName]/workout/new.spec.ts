import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { toast } from 'vue3-toastify';
import NewWorkoutPage from './new.vue';
import { registerWorkout } from '~/services/workout';
import { getExercises } from '~/services/exercise';

const { pushMock, routeMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  routeMock: {
    params: { userName: 'togarci' },
  },
}));

mockNuxtImport('useRoute', () => () => routeMock);

mockNuxtImport('useRouter', () => () => ({
  push: pushMock,
}));

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/workout', () => ({
  registerWorkout: vi.fn(),
}));

vi.mock('~/services/exercise', () => ({
  getExercises: vi.fn(),
}));

describe('NewWorkoutPage', () => {
  const mockExercises = [{ id: 1, name: 'Supino Reto', muscleGroup: 'Peito' }];

  const mountPage = async () => {
    const wrapper = mount(NewWorkoutPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          TrashSVG: true,
        },
      },
    });
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getExercises).mockResolvedValue({
      statusCode: 200,
      data: mockExercises,
    });
  });

  it('deve carregar os exercícios disponíveis e renderizar o formulário de criação', async () => {
    const wrapper = await mountPage();

    expect(getExercises).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('Novo Treino');
    expect(wrapper.find('[data-testId="workout-form"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="workout-exercises-empty"]').exists()).toBe(true);
  });

  it('deve exibir WorkoutFormSkeleton enquanto carrega os exercícios', async () => {
    let resolveExercises!: (value: any) => void;
    vi.mocked(getExercises).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveExercises = resolve;
      })
    );

    const wrapper = mount(NewWorkoutPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          TrashSVG: true,
        },
      },
    });

    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testId="workout-form-loading"]').exists()).toBe(true);

    resolveExercises({
      statusCode: 200,
      data: mockExercises,
    });
    await flushPromises();

    expect(wrapper.find('[data-testId="workout-form-loading"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="workout-form"]').exists()).toBe(true);
  });

  it('deve cadastrar o treino e redirecionar para a listagem', async () => {
    vi.mocked(registerWorkout).mockResolvedValue({
      statusCode: 201,
      message: 'Treino cadastrado com sucesso!',
      data: {
        id: 25,
        name: 'Treino C - Pernas',
        description: 'Inferiores completo',
        personalId: 1,
        exercises: [],
      },
    });

    const wrapper = await mountPage();

    await wrapper.find('input[name="workout-name"]').setValue('Treino C - Pernas');
    await wrapper.find('input[name="workout-description"]').setValue('Inferiores completo');
    await wrapper.find('[data-testId="workout-form"]').trigger('submit');
    await flushPromises();

    expect(registerWorkout).toHaveBeenCalledWith({
      name: 'Treino C - Pernas',
      description: 'Inferiores completo',
      exercises: [],
    });
    expect(toast.success).toHaveBeenCalledWith('Treino cadastrado com sucesso!');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');
  });

  it('deve retornar para a listagem ao clicar em Voltar ou Cancelar', async () => {
    const wrapper = await mountPage();

    await wrapper.find('[data-testId="back-to-workouts-link"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');

    pushMock.mockClear();

    await wrapper.find('[data-testId="cancel-workout-form-button"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');
  });
});
