import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { toast } from 'vue3-toastify';
import EditWorkoutModal from './index.vue';
import {
  deleteWorkout,
  getWorkout,
  registerWorkout,
  updateWorkout,
  type WorkoutListItem,
} from '~/services/workout';
import { getExercises } from '~/services/exercise';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/workout', () => ({
  deleteWorkout: vi.fn(),
  getWorkout: vi.fn(),
  registerWorkout: vi.fn(),
  updateWorkout: vi.fn(),
}));

vi.mock('~/services/exercise', () => ({
  getExercises: vi.fn(),
}));

describe('EditWorkoutModal', () => {
  const workoutItem: WorkoutListItem = {
    id: 10,
    name: 'Treino A',
    description: 'Peito e tríceps',
    _count: {
      exercises: 1,
      globals: 3,
    },
  };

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

  const mountModal = async (modelValue = true, workout: WorkoutListItem | null = workoutItem) => {
    const wrapper = mount(EditWorkoutModal, {
      props: {
        modelValue,
        workout,
      },
      global: {
        stubs: {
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
    vi.mocked(getWorkout).mockResolvedValue({
      statusCode: 200,
      data: mockWorkoutDetail,
    });
    vi.mocked(getExercises).mockResolvedValue({
      statusCode: 200,
      data: mockExercises,
    });
  });

  it('deve carregar os detalhes do treino e os exercícios ao abrir', async () => {
    const wrapper = await mountModal();

    expect(getWorkout).toHaveBeenCalledWith(10);
    expect(getExercises).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testId="edit-workout-form"]').exists()).toBe(true);

    const nameInput = wrapper.find('input[name="workout-name"]');
    expect((nameInput.element as HTMLInputElement).value).toBe('Treino A');
    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(1);
  });

  it('deve permitir adicionar e remover linhas de exercício', async () => {
    const wrapper = await mountModal();

    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(1);

    await wrapper.find('[data-testId="add-exercise-row-button"]').trigger('click');
    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(2);

    const removeButtons = wrapper.findAll('[data-testId="remove-exercise-button"]');
    await removeButtons[1]?.trigger('click');
    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(1);
  });

  it('deve enviar atualização via updateWorkout, exibir toast e emitir updated', async () => {
    vi.mocked(updateWorkout).mockResolvedValue({
      statusCode: 200,
      message: 'Treino atualizado com sucesso.',
      data: {
        ...mockWorkoutDetail,
        name: 'Treino A - Atualizado',
        description: 'Nova descrição',
      },
    });

    const wrapper = await mountModal();

    await wrapper.find('input[name="workout-name"]').setValue('Treino A - Atualizado');
    await wrapper.find('input[name="workout-description"]').setValue('Nova descrição');

    await wrapper.find('[data-testId="edit-workout-form"]').trigger('submit');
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
    expect(wrapper.emitted('updated')?.[0]).toEqual([
      {
        id: 10,
        name: 'Treino A - Atualizado',
        description: 'Nova descrição',
        _count: {
          exercises: 1,
          globals: 3,
        },
      },
    ]);
  });

  it('deve exibir estado de erro se falhar ao carregar o treino', async () => {
    vi.mocked(getWorkout).mockRejectedValue(new Error('Falha na API'));

    const wrapper = await mountModal();

    expect(wrapper.find('[data-testId="edit-workout-error"]').exists()).toBe(true);
    expect(toast.error).toHaveBeenCalled();
  });

  it('deve operar em modo criação quando workout for null, cadastrar e emitir created', async () => {
    vi.mocked(registerWorkout).mockResolvedValue({
      statusCode: 201,
      message: 'Treino cadastrado com sucesso!',
      data: {
        id: 25,
        name: 'Treino C - Pernas',
        description: 'Treino completo de inferiores',
        personalId: 1,
        exercises: [],
      },
    });

    const wrapper = await mountModal(true, null);

    expect(getWorkout).not.toHaveBeenCalled();
    expect(getExercises).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('Novo Treino');
    expect(wrapper.find('[data-testId="submit-edit-workout-button"]').text()).toBe('Cadastrar');

    await wrapper.find('input[name="workout-name"]').setValue('Treino C - Pernas');
    await wrapper
      .find('input[name="workout-description"]')
      .setValue('Treino completo de inferiores');

    await wrapper.find('[data-testId="edit-workout-form"]').trigger('submit');
    await flushPromises();

    expect(registerWorkout).toHaveBeenCalledWith({
      name: 'Treino C - Pernas',
      description: 'Treino completo de inferiores',
      exercises: [],
    });
    expect(toast.success).toHaveBeenCalledWith('Treino cadastrado com sucesso!');
    expect(wrapper.emitted('created')?.[0]).toEqual([
      {
        id: 25,
        name: 'Treino C - Pernas',
        description: 'Treino completo de inferiores',
        _count: {
          exercises: 0,
          globals: 0,
        },
      },
    ]);
  });

  it('não deve exibir botão de deletar em modo criação', async () => {
    const wrapper = await mountModal(true, null);

    expect(wrapper.find('[data-testId="delete-workout-button"]').exists()).toBe(false);
  });

  it('deve abrir modal de confirmação ao clicar em deletar e cancelar sem excluir', async () => {
    const wrapper = await mountModal();

    const deleteButton = wrapper.find('[data-testId="delete-workout-button"]');
    expect(deleteButton.exists()).toBe(true);
    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);

    await deleteButton.trigger('click');

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="confirm-delete-modal"]').text()).toContain('Treino A');
    expect(deleteWorkout).not.toHaveBeenCalled();

    await wrapper.find('[data-testId="modal-cancel-button"]').trigger('click');

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);
    expect(deleteWorkout).not.toHaveBeenCalled();
  });

  it('deve deletar o treino após confirmar no modal e emitir deleted', async () => {
    vi.mocked(deleteWorkout).mockResolvedValue({
      statusCode: 200,
      message: 'Treino deletado com sucesso.',
    });

    const wrapper = await mountModal();

    const deleteButton = wrapper.find('[data-testId="delete-workout-button"]');
    expect(deleteButton.exists()).toBe(true);

    await deleteButton.trigger('click');
    expect(deleteWorkout).not.toHaveBeenCalled();

    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');
    await flushPromises();

    expect(deleteWorkout).toHaveBeenCalledWith(10);
    expect(toast.success).toHaveBeenCalledWith('Treino deletado com sucesso.');
    expect(wrapper.emitted('deleted')?.[0]).toEqual([10]);
  });

  it('deve exibir EmptyState quando não houver exercícios adicionados', async () => {
    const wrapper = await mountModal(true, null);

    expect(wrapper.find('[data-testId="edit-workout-exercises-empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Nenhum exercício adicionado a este treino.');
  });

  it('deve exibir EditWorkoutModalSkeleton enquanto estiver carregando os dados do treino', async () => {
    let resolveWorkout!: (value: any) => void;
    vi.mocked(getWorkout).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveWorkout = resolve;
      })
    );

    const wrapper = mount(EditWorkoutModal, {
      props: {
        modelValue: true,
        workout: workoutItem,
      },
      global: {
        stubs: {
          CloseSVG: true,
          TrashSVG: true,
        },
      },
    });

    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testId="edit-workout-loading"]').exists()).toBe(true);

    resolveWorkout({
      statusCode: 200,
      data: mockWorkoutDetail,
    });
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-workout-loading"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="edit-workout-form"]').exists()).toBe(true);
  });
});
