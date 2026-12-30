import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import StudentForm from './index.vue';
import type { StudentDetail } from '~/services/user';
import type { WorkoutListItem } from '~/services/workout';

describe('StudentForm', () => {
  const mockWorkouts: WorkoutListItem[] = [
    { id: 1, name: 'Treino A - Peito', description: 'Peito e tríceps' },
    { id: 2, name: 'Treino B - Costas', description: 'Costas e bíceps' },
    { id: 3, name: 'Treino C - Pernas', description: 'Inferiores completo' },
  ];

  const mockStudentDetail: StudentDetail = {
    id: 101,
    userName: 'lucas.mendes',
    email: 'lucas@email.com',
    global: {
      id: 1,
      name: 'Lucas Mendes',
      userId: 101,
      personalId: 1,
      workouts: [
        {
          id: 501,
          workoutId: 1,
          assignedAt: '2026-10-15T12:00:00.000Z',
          workout: {
            id: 1,
            name: 'Treino A - Peito',
            description: 'Peito e tríceps',
          },
        },
      ],
    },
  };

  const globalStubs = {
    ExerciseSVG: true,
    TrashSVG: true,
    EyeSVG: true,
    CloseEye: true,
    CloseSVG: true,
    CheckboxSVG: true,
  };

  it('deve validar campos obrigatórios e emitir payload limpo no modo create com treinos selecionados', async () => {
    const wrapper = mount(StudentForm, {
      props: {
        mode: 'create',
        availableWorkouts: mockWorkouts,
      },
      global: { stubs: globalStubs },
    });

    const submitButton = wrapper.find('[data-testId="submit-student-form-button"]');
    expect(submitButton.attributes('disabled')).toBeDefined();

    await wrapper.find('input[name="student-name"]').setValue('  João Neto  ');
    await wrapper.find('input[name="student-username"]').setValue('  jNeto  ');
    await wrapper.find('input[name="student-email"]').setValue('  jneto@email.com  ');
    await wrapper.find('input[name="student-password"]').setValue('senha123');
    await wrapper.find('input[name="student-confirm-password"]').setValue('senha123');

    // Abre modal de seleção e seleciona um treino disponível
    expect(wrapper.find('[data-testId="student-workouts-selector"]').exists()).toBe(false);
    await wrapper.find('[data-testId="toggle-assign-workouts-button"]').trigger('click');
    expect(wrapper.find('[data-testId="student-workouts-selector"]').exists()).toBe(true);
    const selectableItems = wrapper.findAll('[data-testId="student-selectable-workout-item"]');
    expect(selectableItems.length).toBe(3);
    await selectableItems[1]?.trigger('click');
    await wrapper.find('[data-testId="close-assign-workouts-modal-button"]').trigger('click');
    expect(wrapper.find('[data-testId="student-workouts-selector"]').exists()).toBe(false);

    expect(submitButton.attributes('disabled')).toBeUndefined();

    await wrapper.find('[data-testId="student-form"]').trigger('submit');

    expect(wrapper.emitted('submit')?.[0]).toEqual([
      {
        name: 'João Neto',
        userName: 'jNeto',
        email: 'jneto@email.com',
        password: 'senha123',
        workoutIds: [2],
        workoutDiff: {
          addedWorkoutIds: [2],
          removedWorkoutUserIds: [],
          orderChanged: true,
        },
      },
    ]);
  });

  it('deve hidratar dados e treinos no modo edit, ocultar senha e calcular diff de treinos ao submeter', async () => {
    const wrapper = mount(StudentForm, {
      props: {
        mode: 'edit',
        initialStudent: mockStudentDetail,
        availableWorkouts: mockWorkouts,
      },
      global: { stubs: globalStubs },
    });

    expect(wrapper.find('input[name="student-password"]').exists()).toBe(false);
    expect((wrapper.find('input[name="student-name"]').element as HTMLInputElement).value).toBe(
      'Lucas Mendes'
    );
    expect(wrapper.findAll('[data-testId="student-assigned-workout-item"]').length).toBe(1);

    // Remove treino inicial (workoutUserId 501)
    await wrapper.find('[data-testId="remove-student-workout-button"]').trigger('click');
    expect(wrapper.find('[data-testId="student-workouts-empty"]').exists()).toBe(true);

    // Adiciona Treino B (id 2)
    await wrapper.find('[data-testId="toggle-assign-workouts-button"]').trigger('click');
    const selectableItems = wrapper.findAll('[data-testId="student-selectable-workout-item"]');
    await selectableItems[1]?.trigger('click');

    await wrapper.find('input[name="student-name"]').setValue('Lucas Silva');
    await wrapper.find('[data-testId="student-form"]').trigger('submit');

    expect(wrapper.emitted('submit')?.[0]).toEqual([
      {
        name: 'Lucas Silva',
        userName: 'lucas.mendes',
        email: 'lucas@email.com',
        workoutIds: [2],
        workoutDiff: {
          addedWorkoutIds: [2],
          removedWorkoutUserIds: [501],
          orderChanged: true,
        },
      },
    ]);
  });

  it('deve reordenar treinos vinculados usando ReorderButtons e emitir workoutIds na nova ordem', async () => {
    const studentWithMultipleWorkouts: StudentDetail = {
      ...mockStudentDetail,
      global: {
        ...mockStudentDetail.global!,
        workouts: [
          {
            id: 501,
            workoutId: 1,
            sort: 0,
            assignedAt: '2026-10-15T12:00:00.000Z',
            workout: { id: 1, name: 'Treino A - Peito', description: 'Peito e tríceps' },
          },
          {
            id: 502,
            workoutId: 2,
            sort: 1,
            assignedAt: '2026-10-16T12:00:00.000Z',
            workout: { id: 2, name: 'Treino B - Costas', description: 'Costas e bíceps' },
          },
        ],
      },
    };

    const wrapper = mount(StudentForm, {
      props: {
        mode: 'edit',
        initialStudent: studentWithMultipleWorkouts,
        availableWorkouts: mockWorkouts,
      },
      global: { stubs: globalStubs },
    });

    const upButtons = wrapper.findAll('[data-testId="move-student-workout-up-button"]');
    const downButtons = wrapper.findAll('[data-testId="move-student-workout-down-button"]');

    expect(upButtons[0]?.attributes('disabled')).toBeDefined();
    expect(downButtons[1]?.attributes('disabled')).toBeDefined();

    // Move o segundo treino (id 2) para cima
    await upButtons[1]?.trigger('click');

    await wrapper.find('[data-testId="student-form"]').trigger('submit');

    expect(wrapper.emitted('submit')?.[0]).toEqual([
      {
        name: 'Lucas Mendes',
        userName: 'lucas.mendes',
        email: 'lucas@email.com',
        workoutIds: [2, 1],
        workoutDiff: {
          addedWorkoutIds: [],
          removedWorkoutUserIds: [],
          orderChanged: true,
        },
      },
    ]);
  });

  it('deve emitir cancel ao clicar no botão Cancelar', async () => {
    const wrapper = mount(StudentForm, {
      props: {
        mode: 'create',
        availableWorkouts: [],
      },
      global: { stubs: globalStubs },
    });

    await wrapper.find('[data-testId="cancel-student-form-button"]').trigger('click');

    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });
});
