import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import PersonalExercisesPage from './exercise.vue';
import {
  getExercises,
  registerExercise,
  updateExercise,
  type Exercise,
} from '~/services/exercise';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/exercise', () => ({
  getExercises: vi.fn(),
  registerExercise: vi.fn(),
  updateExercise: vi.fn(),
}));

describe('PersonalExercisesPage', () => {
  const mockExercises: Exercise[] = [
    {
      id: 1,
      name: 'Supino Reto',
      muscleGroup: 'Peito',
      _count: { workouts: 3 },
    },
    {
      id: 2,
      name: 'Puxada Alta',
      muscleGroup: 'Costas',
      _count: { workouts: 1 },
    },
    {
      id: 3,
      name: 'Rosca Direta',
      muscleGroup: 'Bíceps',
      _count: { workouts: 0 },
    },
  ];

  const mountPage = async () => {
    const wrapper = mount(PersonalExercisesPage, {
      global: {
        stubs: {
          ExerciseSVG: true,
          CloseSVG: true,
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

  it('deve listar todos os exercícios retornados pela API', async () => {
    const wrapper = await mountPage();

    expect(getExercises).toHaveBeenCalledTimes(1);
    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(3);
    expect(wrapper.find('[data-testId="exercises-counter"]').text()).toContain(
      'Exibindo 3 de 3 exercícios'
    );
  });

  it('deve filtrar exercícios por texto (inclusive sem acento) e limpar filtros no estado vazio', async () => {
    const wrapper = await mountPage();

    const searchInput = wrapper.find('input[name="buscar-exercicio"]');
    await searchInput.setValue('biceps');

    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(1);
    expect(wrapper.text()).toContain('Rosca Direta');

    await searchInput.setValue('exercicio-inexistente');
    expect(wrapper.find('[data-testId="exercises-empty-state"]').exists()).toBe(true);

    await wrapper.find('[data-testId="clear-search-button"]').trigger('click');
    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(3);
  });

  it('deve filtrar exercícios por grupo muscular usando o select de filtros', async () => {
    const wrapper = await mountPage();

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');
    const options = wrapper.findAll('[data-testId="custom-select-option"]');
    const peitoOption = options.find((opt) => opt.text() === 'Peito');
    await peitoOption?.trigger('click');

    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(1);
    expect(wrapper.text()).toContain('Supino Reto');
    expect(wrapper.find('[data-testId="exercises-counter"]').text()).toContain(
      'Exibindo 1 de 1 exercícios'
    );
  });

  it('deve paginar os exercícios em lotes de 24 e carregar mais ao clicar no botão', async () => {
    const manyExercises: Exercise[] = Array.from({ length: 30 }, (_, index) => ({
      id: index + 1,
      name: `Exercício ${index + 1}`,
      muscleGroup: 'Peito',
      _count: { workouts: 0 },
    }));

    vi.mocked(getExercises).mockResolvedValue({
      statusCode: 200,
      data: manyExercises,
    });

    const wrapper = await mountPage();

    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(24);
    expect(wrapper.find('[data-testId="exercises-counter"]').text()).toContain(
      'Exibindo 24 de 30 exercícios'
    );

    const loadMoreButton = wrapper.find('[data-testId="load-more-exercises-button"]');
    expect(loadMoreButton.exists()).toBe(true);
    expect(loadMoreButton.text()).toContain('6 restantes');

    await loadMoreButton.trigger('click');

    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(30);
    expect(wrapper.find('[data-testId="load-more-exercises-button"]').exists()).toBe(false);
  });

  it('deve exibir estado vazio quando a API retornar 404', async () => {
    vi.mocked(getExercises).mockRejectedValue({ response: { status: 404 } });

    const wrapper = await mountPage();

    expect(wrapper.find('[data-testId="exercises-empty-state"]').exists()).toBe(true);
    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(0);
  });

  it('deve abrir o modal de criação ao clicar em Novo exercício e adicionar à lista', async () => {
    vi.mocked(registerExercise).mockResolvedValue({
      statusCode: 201,
      message: 'Exercício cadastrado com sucesso.',
      data: {
        id: 4,
        name: 'Agachamento Livre',
        muscleGroup: 'Quadríceps',
      },
    });

    const wrapper = await mountPage();

    await wrapper.find('[data-testId="open-new-exercise-modal"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-exercise-form"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Novo Exercício');

    await wrapper.find('input[name="exercise-name"]').setValue('Agachamento Livre');
    await wrapper.find('[data-testId="edit-exercise-form"]').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-exercise-form"]').exists()).toBe(false);
    expect(wrapper.findAll('[data-testId="exercise-card"]').length).toBe(4);
    expect(wrapper.findAll('[data-testId="exercise-card"]')[0]?.text()).toContain(
      'Agachamento Livre'
    );
  });

  it('deve abrir o modal de edição ao clicar em um exercício e atualizar a lista após salvar', async () => {
    vi.mocked(updateExercise).mockResolvedValue({
      statusCode: 200,
      message: 'Exercício atualizado com sucesso.',
      data: {
        id: 1,
        name: 'Supino Reto com Barra',
        muscleGroup: 'Peito',
      },
    });

    const wrapper = await mountPage();

    await wrapper.findAll('[data-testId="exercise-card"]')[0]?.trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-exercise-form"]').exists()).toBe(true);

    await wrapper.find('input[name="exercise-name"]').setValue('Supino Reto com Barra');
    await wrapper.find('[data-testId="edit-exercise-form"]').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-testId="edit-exercise-form"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Supino Reto com Barra');
  });
});
