import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { toast } from 'vue3-toastify';
import EditWorkoutPage from './[workoutId].vue';
import { deleteWorkout, getWorkout, updateWorkout } from '~/services/workout';
import { getExercises } from '~/services/exercise';

const { pushMock, routeMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  routeMock: {
    params: { userName: 'togarci', workoutId: '10' },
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
  deleteWorkout: vi.fn(),
  getWorkout: vi.fn(),
  updateWorkout: vi.fn(),
}));

vi.mock('~/services/exercise', () => ({
  getExercises: vi.fn(),
}));

describe('EditWorkoutPage', () => {
  const mockExercises = [
    { id: 1, name: 'Supino Reto', muscleGroup: 'Peito' },
    { id: 2, name: 'Tríceps Pulley', muscleGroup: 'Tríceps' },
  ];

  const mockWorkoutDetail = {
    id: 10,
    name: 'Treino A',
    description: 'Peito e tríceps',
    personalId: 1,
    exercises: [
      {
        id: 100,
        workoutId: 10,
        exerciseId: 1,
        sets: 4,
        reps: '8-12',
        restTime: 60,
        order: 0,
        observation: 'Cadência controlada',
        tags: [],
        exercise: mockExercises[0],
      },
    ],
  };

  const mountPage = async () => {
    const wrapper = mount(EditWorkoutPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          CloseSVG: true,
          TrashSVG: true,
        },
      },
    });
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    routeMock.params = { userName: 'togarci', workoutId: '10' };

    vi.mocked(getWorkout).mockResolvedValue({
      statusCode: 200,
      data: mockWorkoutDetail,
    });
    vi.mocked(getExercises).mockResolvedValue({
      statusCode: 200,
      data: mockExercises,
    });
  });

  it('deve carregar os detalhes do treino e renderizar o formulário preenchido', async () => {
    const wrapper = await mountPage();

    expect(getWorkout).toHaveBeenCalledWith(10);
    expect(getExercises).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testId="workout-form"]').exists()).toBe(true);

    const nameInput = wrapper.find('input[name="workout-name"]');
    expect((nameInput.element as HTMLInputElement).value).toBe('Treino A');
    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(1);
  });

  it('deve exibir WorkoutFormSkeleton enquanto estiver carregando o treino', async () => {
    let resolveWorkout!: (value: any) => void;
    vi.mocked(getWorkout).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveWorkout = resolve;
      })
    );

    const wrapper = mount(EditWorkoutPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          CloseSVG: true,
          TrashSVG: true,
        },
      },
    });

    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testId="workout-form-loading"]').exists()).toBe(true);

    resolveWorkout({
      statusCode: 200,
      data: mockWorkoutDetail,
    });
    await flushPromises();

    expect(wrapper.find('[data-testId="workout-form-loading"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="workout-form"]').exists()).toBe(true);
  });

  it('deve exibir estado inválido quando workoutId na URL não for numérico positivo', async () => {
    routeMock.params = { userName: 'togarci', workoutId: 'invalido' };

    const wrapper = await mountPage();

    expect(getWorkout).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testId="edit-workout-invalid"]').exists()).toBe(true);

    await wrapper.find('[data-testId="back-to-workouts-button"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');
  });

  it('deve exibir estado de erro com retry se falhar ao carregar o treino', async () => {
    vi.mocked(getWorkout).mockRejectedValueOnce(new Error('Falha na API'));

    const wrapper = await mountPage();

    expect(wrapper.find('[data-testId="edit-workout-error"]').exists()).toBe(true);
    expect(toast.error).toHaveBeenCalled();

    await wrapper.find('[data-testId="retry-load-workout-button"]').trigger('click');
    await flushPromises();

    expect(getWorkout).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testId="workout-form"]').exists()).toBe(true);
  });

  it('deve atualizar o treino e redirecionar para a listagem ao salvar', async () => {
    vi.mocked(updateWorkout).mockResolvedValue({
      statusCode: 200,
      message: 'Treino atualizado com sucesso.',
      data: {
        ...mockWorkoutDetail,
        name: 'Treino A - Atualizado',
        description: 'Nova descrição',
      },
    });

    const wrapper = await mountPage();

    await wrapper.find('input[name="workout-name"]').setValue('Treino A - Atualizado');
    await wrapper.find('input[name="workout-description"]').setValue('Nova descrição');
    await wrapper.find('[data-testId="workout-form"]').trigger('submit');
    await flushPromises();

    expect(updateWorkout).toHaveBeenCalledWith(10, {
      name: 'Treino A - Atualizado',
      description: 'Nova descrição',
      exercises: [
        {
          exerciseId: 1,
          sets: 4,
          reps: '8-12',
          restTime: 60,
          order: 0,
          observation: 'Cadência controlada',
          tags: [],
        },
      ],
    });
    expect(toast.success).toHaveBeenCalledWith('Treino atualizado com sucesso.');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');
  });

  it('deve confirmar e deletar o treino, redirecionando para a listagem', async () => {
    vi.mocked(deleteWorkout).mockResolvedValue({
      statusCode: 200,
      message: 'Treino deletado com sucesso.',
    });

    const wrapper = await mountPage();

    await wrapper.find('[data-testId="delete-workout-button"]').trigger('click');
    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(true);
    expect(deleteWorkout).not.toHaveBeenCalled();

    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');
    await flushPromises();

    expect(deleteWorkout).toHaveBeenCalledWith(10);
    expect(toast.success).toHaveBeenCalledWith('Treino deletado com sucesso.');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');
  });

  it('deve voltar para a listagem ao clicar em Voltar ou Cancelar', async () => {
    const wrapper = await mountPage();

    await wrapper.find('[data-testId="back-to-workouts-link"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');

    pushMock.mockClear();

    await wrapper.find('[data-testId="cancel-workout-form-button"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');
  });
});
