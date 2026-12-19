import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import PersonalWorkoutsPage from './workout.vue';
import { getWorkouts, getWorkout, registerWorkout, updateWorkout } from '~/services/workout';
import { getExercises } from '~/services/exercise';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/workout', () => ({
  getWorkouts: vi.fn(),
  getWorkout: vi.fn(),
  registerWorkout: vi.fn(),
  updateWorkout: vi.fn(),
}));

vi.mock('~/services/exercise', () => ({
  getExercises: vi.fn(),
}));

describe('PersonalWorkoutsPage', () => {
  const mockWorkouts = [
    {
      id: 1,
      name: 'Treino A - Peito e Tríceps',
      description: 'Hipertrofia superiores',
      exercises: [],
      _count: { exercises: 5, globals: 2 },
    },
    {
      id: 2,
      name: 'Treino B - Costas e Bíceps',
      description: 'Força dorsal',
      exercises: [],
      _count: { exercises: 4, globals: 1 },
    },
  ];

  const mountPage = async () => {
    const wrapper = mount(PersonalWorkoutsPage, {
      global: {
        stubs: {
          FitSVG: true,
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
    vi.mocked(getWorkouts).mockResolvedValue({
      statusCode: 200,
      data: mockWorkouts,
    });
    vi.mocked(getExercises).mockResolvedValue({
      statusCode: 200,
      data: [{ id: 1, name: 'Supino Reto', muscleGroup: 'Peito' }],
    });
    vi.mocked(getWorkout).mockResolvedValue({
      statusCode: 200,
      data: {
        id: 1,
        name: 'Treino A - Peito e Tríceps',
        description: 'Hipertrofia superiores',
        personalId: 1,
        exercises: [],
      },
    });
  });

  it('deve listar todos os treinos retornados pela API', async () => {
    const wrapper = await mountPage();

    expect(getWorkouts).toHaveBeenCalledTimes(1);
    expect(wrapper.findAll('[data-testId="workout-card"]').length).toBe(2);
    expect(wrapper.find('[data-testId="workouts-counter"]').text()).toContain(
      'Exibindo 2 de 2 treinos'
    );
  });

  it('deve filtrar os treinos pelo campo de busca e limpar ao clicar no botão', async () => {
    const wrapper = await mountPage();

    const searchInput = wrapper.find('input[name="buscar-treino"]');
    await searchInput.setValue('Costas');

    expect(wrapper.findAll('[data-testId="workout-card"]').length).toBe(1);
    expect(wrapper.text()).toContain('Treino B - Costas e Bíceps');

    await searchInput.setValue('treino-inexistente');
    expect(wrapper.find('[data-testId="workouts-empty-state"]').exists()).toBe(true);

    await wrapper.find('[data-testId="clear-search-button"]').trigger('click');
    expect(wrapper.findAll('[data-testId="workout-card"]').length).toBe(2);
  });

  it('deve exibir estado vazio quando a API retornar 404', async () => {
    vi.mocked(getWorkouts).mockRejectedValue({ response: { status: 404 } });

    const wrapper = await mountPage();

    expect(wrapper.find('[data-testId="workouts-empty-state"]').exists()).toBe(true);
    expect(wrapper.findAll('[data-testId="workout-card"]').length).toBe(0);
  });

  it('deve abrir o modal de edição ao clicar em um treino e atualizar a lista após salvar', async () => {
    vi.mocked(updateWorkout).mockResolvedValue({
      statusCode: 200,
      message: 'Treino atualizado com sucesso.',
      data: {
        id: 1,
        name: 'Treino A - Editado',
        description: 'Nova descrição',
        personalId: 1,
        exercises: [],
      },
    });

    const wrapper = await mountPage();

    await wrapper.findAll('[data-testId="workout-card"]')[0]?.trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-workout-form"]').exists()).toBe(true);

    await wrapper.find('input[name="workout-name"]').setValue('Treino A - Editado');
    await wrapper.find('input[name="workout-description"]').setValue('Nova descrição');
    await wrapper.find('[data-testId="edit-workout-form"]').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-workout-form"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Treino A - Editado');
    expect(wrapper.text()).toContain('Nova descrição');
  });

  it('deve abrir o modal em modo criação ao clicar no botão Novo treino e adicionar à lista', async () => {
    vi.mocked(registerWorkout).mockResolvedValue({
      statusCode: 201,
      message: 'Treino cadastrado com sucesso!',
      data: {
        id: 3,
        name: 'Treino C - Pernas',
        description: 'Inferiores completo',
        personalId: 1,
        exercises: [],
      },
    });

    const wrapper = await mountPage();

    await wrapper.find('[data-testId="open-new-workout-modal"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-workout-form"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Novo Treino');

    await wrapper.find('input[name="workout-name"]').setValue('Treino C - Pernas');
    await wrapper.find('input[name="workout-description"]').setValue('Inferiores completo');
    await wrapper.find('[data-testId="edit-workout-form"]').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-workout-form"]').exists()).toBe(false);
    expect(wrapper.findAll('[data-testId="workout-card"]').length).toBe(3);
    expect(wrapper.findAll('[data-testId="workout-card"]')[0]?.text()).toContain(
      'Treino C - Pernas'
    );
  });
});
