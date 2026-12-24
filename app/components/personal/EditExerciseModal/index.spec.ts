import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { toast } from 'vue3-toastify';
import EditExerciseModal from './index.vue';
import { registerExercise, updateExercise, type Exercise } from '~/services/exercise';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/exercise', () => ({
  registerExercise: vi.fn(),
  updateExercise: vi.fn(),
}));

describe('EditExerciseModal', () => {
  const muscleGroupOptions = [
    { label: 'Peito', value: 'Peito' },
    { label: 'Costas', value: 'Costas' },
  ];

  const existingExercise: Exercise = {
    id: 10,
    name: 'Supino Reto',
    muscleGroup: 'Peito',
    _count: { workouts: 2 },
  };

  const mountModal = (props: { modelValue?: boolean; exercise?: Exercise | null } = {}) =>
    mount(EditExerciseModal, {
      props: {
        modelValue: props.modelValue ?? true,
        exercise: props.exercise ?? null,
        muscleGroupOptions,
      },
      global: {
        stubs: {
          CloseSVG: true,
        },
      },
    });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve validar o nome obrigatório e desabilitar o botão de submit quando inválido', async () => {
    const wrapper = mountModal();

    const submitButton = wrapper.find('[data-testId="submit-edit-exercise-button"]');
    expect(submitButton.attributes('disabled')).toBeDefined();

    await wrapper.find('input[name="exercise-name"]').setValue('A');
    expect(wrapper.text()).toContain('O nome do exercício deve ter no mínimo 2 caracteres');
    expect(submitButton.attributes('disabled')).toBeDefined();

    await wrapper.find('input[name="exercise-name"]').setValue('Supino Inclinado');
    expect(submitButton.attributes('disabled')).toBeUndefined();
  });

  it('deve cadastrar um novo exercício, emitir created e exibir toast de sucesso', async () => {
    vi.mocked(registerExercise).mockResolvedValue({
      statusCode: 201,
      message: 'Exercício cadastrado com sucesso.',
      data: {
        id: 99,
        name: 'Remada Curvada',
        muscleGroup: 'Costas',
      },
    });

    const wrapper = mountModal();

    expect(wrapper.text()).toContain('Novo Exercício');

    await wrapper.find('input[name="exercise-name"]').setValue('Remada Curvada');
    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');
    const options = wrapper.findAll('[data-testId="custom-select-option"]');
    const costasOption = options.find((opt) => opt.text() === 'Costas');
    await costasOption?.trigger('click');

    await wrapper.find('[data-testId="edit-exercise-form"]').trigger('submit');
    await flushPromises();

    expect(registerExercise).toHaveBeenCalledWith({
      name: 'Remada Curvada',
      muscleGroup: 'Costas',
    });
    expect(toast.success).toHaveBeenCalledWith('Exercício cadastrado com sucesso.');
    expect(wrapper.emitted('created')?.[0]?.[0]).toEqual({
      id: 99,
      name: 'Remada Curvada',
      muscleGroup: 'Costas',
      _count: { workouts: 0 },
    });
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);
  });

  it('deve pré-preencher os campos no modo edição, atualizar o exercício e preservar _count', async () => {
    vi.mocked(updateExercise).mockResolvedValue({
      statusCode: 200,
      message: 'Exercício atualizado com sucesso.',
      data: {
        id: 10,
        name: 'Supino Reto com Barra',
        muscleGroup: 'Peito',
      },
    });

    const wrapper = mountModal({ exercise: existingExercise });

    expect(wrapper.text()).toContain('Editar Exercício');
    expect((wrapper.find('input[name="exercise-name"]').element as HTMLInputElement).value).toBe(
      'Supino Reto'
    );

    await wrapper.find('input[name="exercise-name"]').setValue('Supino Reto com Barra');
    await wrapper.find('[data-testId="edit-exercise-form"]').trigger('submit');
    await flushPromises();

    expect(updateExercise).toHaveBeenCalledWith({
      id: 10,
      name: 'Supino Reto com Barra',
      muscleGroup: 'Peito',
    });
    expect(toast.success).toHaveBeenCalledWith('Exercício atualizado com sucesso.');
    expect(wrapper.emitted('updated')?.[0]?.[0]).toEqual({
      id: 10,
      name: 'Supino Reto com Barra',
      muscleGroup: 'Peito',
      _count: { workouts: 2 },
    });
  });

  it('deve exibir mensagem específica ao receber erro 409 (nome duplicado)', async () => {
    vi.mocked(registerExercise).mockRejectedValue({
      response: {
        status: 409,
        data: { message: 'Conflict' },
      },
    });

    const wrapper = mountModal();

    await wrapper.find('input[name="exercise-name"]').setValue('Supino Reto');
    await wrapper.find('[data-testId="edit-exercise-form"]').trigger('submit');
    await flushPromises();

    expect(toast.error).toHaveBeenCalledWith('Já existe um exercício cadastrado com este nome.');
    expect(wrapper.emitted('created')).toBeFalsy();
  });
});
