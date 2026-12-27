import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import PersonalWorkoutsPage from './index.vue';
import { getWorkouts } from '~/services/workout';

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

vi.mock('~/services/workout', () => ({
  getWorkouts: vi.fn(),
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

  it('deve navegar para a tela dedicada de edição ao clicar em um treino', async () => {
    const wrapper = await mountPage();

    await wrapper.findAll('[data-testId="workout-card"]')[0]?.trigger('click');

    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout/1');
  });

  it('deve navegar para a tela dedicada de criação ao clicar no botão Novo treino', async () => {
    const wrapper = await mountPage();

    await wrapper.find('[data-testId="new-workout-button"]').trigger('click');

    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout/new');
  });
});
