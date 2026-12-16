import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { toast } from 'vue3-toastify';
import { deleteWorkoutUser, setWorkoutUser } from '~/services/personal';
import { getWorkouts } from '~/services/workout';
import StudentDetailsModal from './index.vue';
import type { PersonalStudentMock } from '~/states/mockPersonalStudents';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/personal', () => ({
  deleteWorkoutUser: vi.fn(),
  setWorkoutUser: vi.fn(),
}));

vi.mock('~/services/workout', () => ({
  getWorkouts: vi.fn(),
}));

describe('StudentDetailsModal', () => {
  const defaultStubs = {
    FitSVG: true,
    ExerciseSVG: true,
    CloseSVG: true,
    TrashSVG: true,
    ArrowLeft: true,
    CheckboxSVG: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const studentWithWorkouts: PersonalStudentMock = {
    id: 1,
    name: 'Lucas Mendes',
    userName: 'lucas.mendes',
    email: 'lucas.mendes@email.com',
    workoutsCount: 2,
    lastWorkout: 'Treino A - Peito e Tríceps',
    workouts: [
      {
        id: 10,
        workoutUserId: 100,
        name: 'Treino A - Peito e Tríceps',
        description: 'Foco em hipertrofia',
        assignedAt: '2026-10-15T12:00:00.000Z',
      },
      {
        id: 11,
        workoutUserId: 101,
        name: 'Treino B - Costas e Bíceps',
        description: null,
      },
    ],
  };

  const studentWithoutWorkouts: PersonalStudentMock = {
    id: 2,
    name: 'Juliana Rocha',
    userName: 'juliana.rocha',
    email: 'juliana.rocha@email.com',
    workoutsCount: 0,
    workouts: [],
  };

  it('não deve renderizar o conteúdo quando modelValue for false', () => {
    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: false,
        student: studentWithWorkouts,
      },
      global: {
        stubs: {
          FitSVG: true,
          ExerciseSVG: true,
          CloseSVG: true,
        },
      },
    });

    expect(wrapper.find('[data-testId="student-details-modal"]').exists()).toBe(false);
  });

  it('deve renderizar as informações do aluno e a lista de treinos atribuídos quando aberto', () => {
    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: {
          FitSVG: true,
          ExerciseSVG: true,
          CloseSVG: true,
        },
      },
    });

    expect(wrapper.find('[data-testId="modal-student-name"]').text()).toBe('Lucas Mendes');
    expect(wrapper.find('[data-testId="modal-student-username"]').text()).toBe('@lucas.mendes');
    expect(wrapper.find('[data-testId="modal-student-email"]').text()).toBe(
      'lucas.mendes@email.com'
    );
    expect(wrapper.text()).toContain('Treinos atribuídos (2)');

    const workoutItems = wrapper.findAll('[data-testId="modal-workout-item"]');
    expect(workoutItems.length).toBe(2);
    expect(workoutItems[0]?.text()).toContain('Treino A - Peito e Tríceps');
    expect(workoutItems[0]?.text()).toContain('Foco em hipertrofia');
    expect(workoutItems[1]?.text()).toContain('Treino B - Costas e Bíceps');
  });

  it('deve exibir estado vazio quando o aluno não possuir treinos atribuídos', () => {
    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithoutWorkouts,
      },
      global: {
        stubs: {
          FitSVG: true,
          ExerciseSVG: true,
          CloseSVG: true,
        },
      },
    });

    expect(wrapper.find('[data-testId="modal-student-workouts-empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Nenhum treino atribuído a este aluno.');
  });

  it('deve abrir modal de confirmação e cancelar sem desvincular o treino', async () => {
    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);

    const deleteButtons = wrapper.findAll('[data-testId="delete-workout-button"]');
    await deleteButtons[0]?.trigger('click');

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="confirm-delete-modal"]').text()).toContain(
      'Treino A - Peito e Tríceps'
    );
    expect(deleteWorkoutUser).not.toHaveBeenCalled();

    await wrapper.find('[data-testId="modal-cancel-button"]').trigger('click');

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);
    expect(deleteWorkoutUser).not.toHaveBeenCalled();
  });

  it('deve desvincular o treino após confirmar no modal e emitir workoutDeleted', async () => {
    vi.mocked(deleteWorkoutUser).mockResolvedValue({
      statusCode: 200,
      message: 'Treino desvinculado do aluno com sucesso.',
    });

    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    const deleteButtons = wrapper.findAll('[data-testId="delete-workout-button"]');
    expect(deleteButtons.length).toBe(2);

    await deleteButtons[0]?.trigger('click');
    expect(deleteWorkoutUser).not.toHaveBeenCalled();

    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');
    await flushPromises();

    expect(deleteWorkoutUser).toHaveBeenCalledWith(100);
    expect(toast.success).toHaveBeenCalledWith('Treino desvinculado do aluno com sucesso.');
    expect(wrapper.emitted('workoutDeleted')).toEqual([[100]]);
  });

  it('deve exibir toast de erro e não emitir workoutDeleted quando a exclusão falhar', async () => {
    vi.mocked(deleteWorkoutUser).mockRejectedValue({
      response: {
        data: {
          message: 'Você não tem permissão para desvincular este treino.',
        },
      },
    });

    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    const deleteButtons = wrapper.findAll('[data-testId="delete-workout-button"]');
    await deleteButtons[0]?.trigger('click');
    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');
    await flushPromises();

    expect(deleteWorkoutUser).toHaveBeenCalledWith(100);
    expect(toast.error).toHaveBeenCalledWith(
      'Você não tem permissão para desvincular este treino.'
    );
    expect(wrapper.emitted('workoutDeleted')).toBeUndefined();
  });

  it('deve exibir a seção de seleção de treinos do personal ao clicar em "+ Adicionar Treino", filtrar pela busca e gerenciar a lista de ids selecionados', async () => {
    vi.mocked(getWorkouts).mockResolvedValue({
      statusCode: 200,
      data: [
        {
          id: 21,
          name: 'Treino C - Pernas Completo',
          description: 'Foco em quadríceps e posterior',
          exercises: [],
        },
        {
          id: 22,
          name: 'Treino D - Ombros e Abdômen',
          description: 'Deltoides e core',
          exercises: [],
        },
      ],
    });

    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    expect(wrapper.find('[data-testId="modal-student-workouts-list"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="student-assign-workouts-section"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="add-workout-button"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="save-workouts-button"]').exists()).toBe(false);

    await wrapper.find('[data-testId="add-workout-button"]').trigger('click');
    await flushPromises();

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(getWorkouts).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testId="modal-student-workouts-list"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="student-assign-workouts-section"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="add-workout-button"]').exists()).toBe(false);

    const saveButton = wrapper.find('[data-testId="save-workouts-button"]');
    expect(saveButton.exists()).toBe(true);
    expect((saveButton.element as HTMLButtonElement).disabled).toBe(true);

    const items = wrapper.findAll('[data-testId="selectable-workout-item"]');
    expect(items.length).toBe(2);

    // Seleciona o primeiro treino (id: 21)
    await items[0]?.trigger('click');
    expect(wrapper.text()).toContain('Selecionar treinos (1)');
    expect((saveButton.element as HTMLButtonElement).disabled).toBe(false);

    // Filtra pelo input de busca
    const searchInput = wrapper.find('[data-testId="custom-text-input"]');
    await searchInput.setValue('Ombros');

    const filteredItems = wrapper.findAll('[data-testId="selectable-workout-item"]');
    expect(filteredItems.length).toBe(1);
    expect(filteredItems[0]?.text()).toContain('Treino D - Ombros e Abdômen');

    // Seleciona também o segundo treino (id: 22)
    await filteredItems[0]?.trigger('click');
    expect(wrapper.text()).toContain('Selecionar treinos (2)');

    // Desmarca o treino filtrado (id: 22)
    await filteredItems[0]?.trigger('click');
    expect(wrapper.text()).toContain('Selecionar treinos (1)');

    // Volta para a lista de treinos atribuídos
    await wrapper.find('[data-testId="back-to-workouts-button"]').trigger('click');
    expect(wrapper.find('[data-testId="student-assign-workouts-section"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="modal-student-workouts-list"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="add-workout-button"]').exists()).toBe(true);
  });

  it('deve vincular os treinos selecionados ao clicar em Salvar e emitir workoutsAssigned', async () => {
    vi.mocked(getWorkouts).mockResolvedValue({
      statusCode: 200,
      data: [
        {
          id: 21,
          name: 'Treino C - Pernas Completo',
          description: 'Foco em quadríceps',
          exercises: [],
        },
        {
          id: 22,
          name: 'Treino D - Ombros',
          description: null,
          exercises: [],
        },
      ],
    });

    vi.mocked(setWorkoutUser).mockResolvedValue({
      statusCode: 201,
      message: 'Treinos vinculados ao aluno com sucesso.',
      data: [
        {
          id: 301,
          globalId: 1,
          workoutId: 21,
          assignedAt: '2026-11-24T23:00:00.000Z',
          workout: {
            id: 21,
            name: 'Treino C - Pernas Completo',
            description: 'Foco em quadríceps',
          },
        },
        {
          id: 302,
          globalId: 1,
          workoutId: 22,
          assignedAt: '2026-11-24T23:00:00.000Z',
          workout: {
            id: 22,
            name: 'Treino D - Ombros',
            description: null,
          },
        },
      ],
    });

    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    await wrapper.find('[data-testId="add-workout-button"]').trigger('click');
    await flushPromises();

    const items = wrapper.findAll('[data-testId="selectable-workout-item"]');
    await items[0]?.trigger('click');
    await items[1]?.trigger('click');

    await wrapper.find('[data-testId="save-workouts-button"]').trigger('click');
    await flushPromises();

    expect(setWorkoutUser).toHaveBeenCalledWith({
      globalId: 1,
      workoutIds: [21, 22],
    });
    expect(toast.success).toHaveBeenCalledWith('Treinos vinculados ao aluno com sucesso.');
    expect(wrapper.emitted('workoutsAssigned')).toEqual([
      [
        [
          {
            id: 21,
            workoutUserId: 301,
            name: 'Treino C - Pernas Completo',
            description: 'Foco em quadríceps',
            assignedAt: '2026-11-24T23:00:00.000Z',
          },
          {
            id: 22,
            workoutUserId: 302,
            name: 'Treino D - Ombros',
            description: null,
            assignedAt: '2026-11-24T23:00:00.000Z',
          },
        ],
      ],
    ]);
    expect(wrapper.find('[data-testId="student-assign-workouts-section"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="modal-student-workouts-list"]').exists()).toBe(true);
  });

  it('deve desabilitar e impedir a seleção de treinos já vinculados ao aluno', async () => {
    vi.mocked(getWorkouts).mockResolvedValue({
      statusCode: 200,
      data: [
        {
          id: 10,
          name: 'Treino A - Peito e Tríceps',
          description: 'Foco em hipertrofia',
          exercises: [],
        },
        {
          id: 21,
          name: 'Treino C - Pernas Completo',
          description: 'Foco em quadríceps',
          exercises: [],
        },
      ],
    });

    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    await wrapper.find('[data-testId="add-workout-button"]').trigger('click');
    await flushPromises();

    const items = wrapper.findAll('[data-testId="selectable-workout-item"]');
    expect(items.length).toBe(2);

    const assignedItem = items[0]!;
    const availableItem = items[1]!;

    // Treino já vinculado (id: 10) aparece desabilitado e marcado no checkbox
    expect(assignedItem.find('[data-testId="selectable-workout-name"]').classes()).toContain(
      'text-text-secondary/40'
    );
    const assignedCheckbox = assignedItem.find('[role="checkbox"]');
    expect(assignedCheckbox.attributes('disabled')).toBeDefined();
    expect(assignedCheckbox.attributes('aria-checked')).toBe('true');

    // Clicar no treino já vinculado não seleciona nem habilita o botão Salvar
    await assignedItem.trigger('click');
    const saveButton = wrapper.find('[data-testId="save-workouts-button"]');
    expect(wrapper.text()).toContain('Selecionar treinos (0)');
    expect((saveButton.element as HTMLButtonElement).disabled).toBe(true);

    // Treino não vinculado (id: 21) pode ser selecionado normalmente
    const availableCheckbox = availableItem.find('[role="checkbox"]');
    expect(availableCheckbox.attributes('disabled')).toBeUndefined();
    await availableItem.trigger('click');
    expect(wrapper.text()).toContain('Selecionar treinos (1)');
    expect((saveButton.element as HTMLButtonElement).disabled).toBe(false);
  });

  it('deve exibir toast de erro e manter a seção aberta quando setWorkoutUser falhar', async () => {
    vi.mocked(getWorkouts).mockResolvedValue({
      statusCode: 200,
      data: [
        {
          id: 21,
          name: 'Treino C - Pernas Completo',
          description: 'Foco em quadríceps',
          exercises: [],
        },
      ],
    });

    vi.mocked(setWorkoutUser).mockRejectedValue({
      response: {
        data: {
          message: 'Não foi possível vincular os treinos ao aluno.',
        },
      },
    });

    const wrapper = mount(StudentDetailsModal, {
      props: {
        modelValue: true,
        student: studentWithWorkouts,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    await wrapper.find('[data-testId="add-workout-button"]').trigger('click');
    await flushPromises();

    await wrapper.find('[data-testId="selectable-workout-item"]').trigger('click');
    await wrapper.find('[data-testId="save-workouts-button"]').trigger('click');
    await flushPromises();

    expect(toast.error).toHaveBeenCalledWith('Não foi possível vincular os treinos ao aluno.');
    expect(wrapper.emitted('workoutsAssigned')).toBeUndefined();
    expect(wrapper.find('[data-testId="student-assign-workouts-section"]').exists()).toBe(true);
  });
});
