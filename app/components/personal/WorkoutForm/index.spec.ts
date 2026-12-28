import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import WorkoutForm from './index.vue';
import type { WorkoutDetail } from '~/services/workout';
import type { Exercise } from '~/services/exercise';

describe('WorkoutForm', () => {
  const mockExercises: Exercise[] = [
    { id: 1, name: 'Supino Reto', muscleGroup: 'Peito' },
    { id: 2, name: 'Tríceps Pulley', muscleGroup: 'Tríceps' },
  ];

  const mockWorkoutDetail: WorkoutDetail = {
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
      {
        id: 101,
        workoutId: 10,
        exerciseId: 2,
        sets: 3,
        reps: '12',
        restTime: 45,
        order: 1,
        observation: '',
        tags: [],
        exercise: mockExercises[1],
      },
    ],
  };

  const mountForm = (props: Record<string, any> = {}) =>
    mount(WorkoutForm, {
      props: {
        mode: 'edit',
        initialWorkout: mockWorkoutDetail,
        availableExercises: mockExercises,
        ...props,
      },
      global: {
        stubs: {
          TrashSVG: true,
        },
      },
    });

  it('deve hidratar os campos e iniciar exercícios recolhidos em modo edição mostrando ordem, nome e botão de excluir', () => {
    const wrapper = mountForm();

    const nameInput = wrapper.find('input[name="workout-name"]');
    const descInput = wrapper.find('input[name="workout-description"]');

    expect((nameInput.element as HTMLInputElement).value).toBe('Treino A');
    expect((descInput.element as HTMLInputElement).value).toBe('Peito e tríceps');
    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(2);
    expect(wrapper.findAll('[data-testId="workout-exercise-content"]').length).toBe(0);
    expect(wrapper.findAll('[data-testId="remove-exercise-button"]').length).toBe(2);
    expect(wrapper.findAll('[data-testId="workout-exercise-title"]')[0]?.text()).toBe(
      'Supino Reto (Peito)'
    );
    expect(wrapper.find('[data-testId="submit-workout-form-button"]').text()).toBe(
      'Salvar alterações'
    );
  });

  it('deve expandir um exercício recolhido ao clicar no cabeçalho e iniciar novos exercícios expandidos', async () => {
    const wrapper = mountForm();

    expect(wrapper.findAll('[data-testId="workout-exercise-content"]').length).toBe(0);

    await wrapper.findAll('[data-testId="toggle-exercise-expand"]')[0]?.trigger('click');
    expect(wrapper.findAll('[data-testId="workout-exercise-content"]').length).toBe(1);

    await wrapper.find('[data-testId="add-exercise-row-button"]').trigger('click');
    const rows = wrapper.findAll('[data-testId="workout-exercise-row"]');
    expect(rows.length).toBe(3);
    expect(rows[0]?.find('[data-testId="workout-exercise-content"]').exists()).toBe(true);
    expect(rows[0]?.find('[data-testId="workout-exercise-title"]').text()).toBe('Novo exercício');
  });

  it('deve exibir EmptyState em modo criação sem exercícios', () => {
    const wrapper = mountForm({ mode: 'create', initialWorkout: null });

    expect(wrapper.find('[data-testId="workout-exercises-empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Nenhum exercício adicionado a este treino.');
    expect(wrapper.find('[data-testId="submit-workout-form-button"]').text()).toBe('Cadastrar');
  });

  it('deve permitir adicionar, reordenar e remover linhas de exercício', async () => {
    const wrapper = mountForm();

    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(2);

    await wrapper.find('[data-testId="add-exercise-row-button"]').trigger('click');
    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(3);

    const removeButtons = wrapper.findAll('[data-testId="remove-exercise-button"]');
    await removeButtons[0]?.trigger('click');
    expect(wrapper.findAll('[data-testId="workout-exercise-row"]').length).toBe(2);

    await wrapper.findAll('[data-testId="toggle-exercise-expand"]')[0]?.trigger('click');

    const moveDownButtons = wrapper.findAll('[data-testId="move-exercise-down-button"]');
    await moveDownButtons[0]?.trigger('click');

    await wrapper.find('[data-testId="workout-form"]').trigger('submit');
    const submitted = wrapper.emitted('submit')?.[0]?.[0] as any;
    expect(submitted.exercises[0].exerciseId).toBe(2);
    expect(submitted.exercises[0].order).toBe(0);
    expect(submitted.exercises[1].exerciseId).toBe(1);
    expect(submitted.exercises[1].order).toBe(1);
  });

  it('deve emitir submit com payload sanitizado ao enviar formulário válido', async () => {
    const wrapper = mountForm({
      mode: 'create',
      initialWorkout: null,
    });

    await wrapper.find('input[name="workout-name"]').setValue('  Treino C - Pernas  ');
    await wrapper.find('input[name="workout-description"]').setValue('   ');

    await wrapper.find('[data-testId="workout-form"]').trigger('submit');

    expect(wrapper.emitted('submit')?.[0]).toEqual([
      {
        name: 'Treino C - Pernas',
        description: null,
        exercises: [],
      },
    ]);
  });

  it('deve manter botão de submit desabilitado quando o formulário for inválido', async () => {
    const wrapper = mountForm({
      mode: 'create',
      initialWorkout: null,
    });

    const submitButton = wrapper.find('[data-testId="submit-workout-form-button"]');
    expect((submitButton.element as HTMLButtonElement).disabled).toBe(true);

    await wrapper.find('input[name="workout-name"]').setValue('A');
    expect((submitButton.element as HTMLButtonElement).disabled).toBe(true);

    await wrapper.find('input[name="workout-name"]').setValue('Treino Válido');
    expect((submitButton.element as HTMLButtonElement).disabled).toBe(false);
  });

  it('deve emitir cancel ao clicar no botão Cancelar', async () => {
    const wrapper = mountForm();

    await wrapper.find('[data-testId="cancel-workout-form-button"]').trigger('click');

    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });
});
