import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { toast } from 'vue3-toastify';
import UpdateWeightModal from './index.vue';
import {
  updateWorkoutExerciseWeight,
  type StudentWorkoutExercise,
} from '~/services/workout';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/workout', () => ({
  updateWorkoutExerciseWeight: vi.fn(),
}));

describe('UpdateWeightModal', () => {
  const exercise: StudentWorkoutExercise = {
    id: 12,
    name: 'Supino Reto',
    sets: 4,
    reps: '10',
    weight: '40',
  };

  const mountModal = (item: StudentWorkoutExercise | null = exercise) =>
    mount(UpdateWeightModal, {
      props: {
        modelValue: true,
        exercise: item,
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

  it('deve pré-preencher o peso atual e atualizar via serviço ao submeter', async () => {
    vi.mocked(updateWorkoutExerciseWeight).mockResolvedValue({
      statusCode: 200,
      message: 'Peso atualizado com sucesso.',
      data: {
        id: 12,
        workoutId: 1,
        exerciseId: 1,
        sets: 4,
        reps: '10',
        order: 0,
        weight: '50',
        tags: [],
      },
    });

    const wrapper = mountModal();

    const input = wrapper.find('input[name="exercise-weight"]');
    expect((input.element as HTMLInputElement).value).toBe('40');

    await input.setValue('50');
    await wrapper.find('[data-testId="update-weight-form"]').trigger('submit');
    await flushPromises();

    expect(updateWorkoutExerciseWeight).toHaveBeenCalledWith({
      id: 12,
      weight: '50',
    });
    expect(toast.success).toHaveBeenCalledWith('Peso atualizado com sucesso.');
    expect(wrapper.emitted('updated')?.[0]).toEqual([12, '50']);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);
  });

  it('deve validar tamanho máximo do peso via schema.ts', async () => {
    const wrapper = mountModal();

    await wrapper
      .find('input[name="exercise-weight"]')
      .setValue('123456789012345678901');

    expect(wrapper.text()).toContain('O peso deve ter no máximo 20 caracteres');
    expect(
      wrapper.find('[data-testId="submit-update-weight-button"]').attributes('disabled')
    ).toBeDefined();
  });

  it('deve exibir toast de erro quando a requisição falhar', async () => {
    vi.mocked(updateWorkoutExerciseWeight).mockRejectedValue({
      response: { data: { message: 'Sem permissão' } },
    });

    const wrapper = mountModal();
    await wrapper.find('[data-testId="update-weight-form"]').trigger('submit');
    await flushPromises();

    expect(toast.error).toHaveBeenCalledWith('Sem permissão');
    expect(wrapper.emitted('updated')).toBeFalsy();
  });
});
