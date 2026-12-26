import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import StudentWorkoutPage from './index.vue';
import { useWorkoutStore } from '~/stores/workout';
import { updateWorkoutExerciseWeight, type WorkoutDetail } from '~/services/workout';

const { pushMock, routeMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  routeMock: { params: { userName: 'togarci', workoutId: '10' } },
}));

mockNuxtImport('useRoute', () => () => routeMock);
mockNuxtImport('useRouter', () => () => ({ push: pushMock }));

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/workout', () => ({
  getWorkouts: vi.fn(),
  getWorkout: vi.fn(),
  updateWorkoutExerciseWeight: vi.fn(),
}));

describe('StudentWorkoutPage', () => {
  const NuxtLinkStub = {
    template: '<a :href="href"><slot /></a>',
    props: ['href'],
  };

  const mockWorkoutDetail: WorkoutDetail = {
    id: 10,
    name: 'Treino A - Peito',
    description: 'Hipertrofia',
    personalId: 1,
    exercises: [
      {
        id: 101,
        workoutId: 10,
        exerciseId: 1,
        sets: 4,
        reps: '10',
        restTime: 60,
        order: 0,
        observation: 'Manter escápulas retraídas',
        weight: '40',
        tags: ['Drop-set'],
        exercise: { id: 1, name: 'Supino Reto', muscleGroup: 'Peito' },
      },
      {
        id: 102,
        workoutId: 10,
        exerciseId: 2,
        sets: 3,
        reps: '12',
        restTime: null,
        order: 1,
        observation: null,
        weight: null,
        tags: [],
        exercise: { id: 2, name: 'Crucifixo', muscleGroup: 'Peito' },
      },
    ],
  };

  const mountPage = async () => {
    const wrapper = mount(StudentWorkoutPage, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          ArrowLeft: true,
          InfoSVG: true,
          FitSVG: true,
          CloseSVG: true,
          CheckboxSVG: true,
        },
      },
    });
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    localStorage.clear();
    routeMock.params = { userName: 'togarci', workoutId: '10' };
  });

  it('deve renderizar exercícios, contador de progresso e atualizar ao marcar itens', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkoutById').mockResolvedValue(mockWorkoutDetail);

    const wrapper = await mountPage();

    expect(wrapper.text()).toContain('Treino A - Peito');
    expect(wrapper.findAll('[data-testId="item-container"]').length).toBe(2);
    expect(wrapper.find('[data-testId="workout-progress-counter"]').text()).toBe('0/2');

    await wrapper.findAll('[data-testId="item-container"]')[0]?.trigger('click');
    expect(wrapper.find('[data-testId="workout-progress-counter"]').text()).toBe('1/2');
  });

  it('deve abrir o modal de observação e o modal de peso atualizando o peso localmente', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkoutById').mockResolvedValue(mockWorkoutDetail);
    vi.mocked(updateWorkoutExerciseWeight).mockResolvedValue({
      statusCode: 200,
      message: 'Peso atualizado com sucesso.',
      data: {
        ...mockWorkoutDetail.exercises[0]!,
        weight: '55',
      },
    });

    const wrapper = await mountPage();

    await wrapper.find('[data-testId="obs-btn"]').trigger('click');
    expect(wrapper.find('[data-testId="obs-modal-content"]').text()).toBe(
      'Manter escápulas retraídas'
    );

    await wrapper.findAll('[data-testId="weight-btn"]')[0]?.trigger('click');
    await wrapper.find('input[name="exercise-weight"]').setValue('55');
    await wrapper.find('[data-testId="update-weight-form"]').trigger('submit');
    await flushPromises();

    expect(wrapper.findAll('[data-testId="weight-btn"]')[0]?.text()).toContain('55 kg');
  });

  it('deve abrir modal de confirmação se nem todos os exercícios estiverem concluídos e salvar progresso ao confirmar', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkoutById').mockResolvedValue(mockWorkoutDetail);

    const wrapper = await mountPage();

    await wrapper.find('[data-testId="finish-workout-button"]').trigger('click');
    expect(wrapper.find('[data-testId="confirm-finish-message"]').exists()).toBe(true);

    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');
    expect(localStorage.getItem('workoutData:togarci')).toBe(JSON.stringify([10]));
    expect(pushMock).toHaveBeenCalledWith('/togarci');
  });

  it('deve finalizar diretamente quando todos os exercícios estiverem concluídos', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkoutById').mockResolvedValue(mockWorkoutDetail);

    const wrapper = await mountPage();

    const items = wrapper.findAll('[data-testId="item-container"]');
    await items[0]?.trigger('click');
    await items[1]?.trigger('click');

    await wrapper.find('[data-testId="finish-workout-button"]').trigger('click');

    expect(wrapper.find('[data-testId="confirm-finish-message"]').exists()).toBe(false);
    expect(localStorage.getItem('workoutData:togarci')).toBe(JSON.stringify([10]));
    expect(pushMock).toHaveBeenCalledWith('/togarci');
  });

  it('deve exibir EmptyState e desabilitar Finalizar quando o treino não tiver exercícios', async () => {
    const workoutStore = useWorkoutStore();
    vi.spyOn(workoutStore, 'fetchWorkoutById').mockResolvedValue({
      ...mockWorkoutDetail,
      exercises: [],
    });

    const wrapper = await mountPage();

    expect(wrapper.find('[data-testId="workout-exercises-empty"]').exists()).toBe(true);
    expect(
      wrapper.find('[data-testId="finish-workout-button"]').attributes('disabled')
    ).toBeDefined();
  });

  it('deve redirecionar para /404 sem chamar a API quando workoutId for inválido', async () => {
    routeMock.params = { userName: 'togarci', workoutId: 'abc' };
    const workoutStore = useWorkoutStore();
    const fetchSpy = vi.spyOn(workoutStore, 'fetchWorkoutById');

    await mountPage();

    expect(pushMock).toHaveBeenCalledWith('/404');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
