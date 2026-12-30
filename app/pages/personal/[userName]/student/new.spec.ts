import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { toast } from 'vue3-toastify';
import NewStudentPage from './new.vue';
import { createUser } from '~/services/user';
import { setWorkoutUser } from '~/services/personal';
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

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/user', () => ({
  createUser: vi.fn(),
}));

vi.mock('~/services/personal', () => ({
  setWorkoutUser: vi.fn(),
}));

vi.mock('~/services/workout', () => ({
  getWorkouts: vi.fn(),
}));

describe('NewStudentPage', () => {
  const mockWorkouts = [
    { id: 1, name: 'Treino A - Peito', description: 'Peito e tríceps', exercises: [] },
  ];

  const mountPage = async () => {
    const wrapper = mount(NewStudentPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          TrashSVG: true,
          ExerciseSVG: true,
          EyeSVG: true,
          CloseEye: true,
          CheckboxSVG: true,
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

  it('deve carregar treinos disponíveis e renderizar o formulário de cadastro', async () => {
    const wrapper = await mountPage();

    expect(getWorkouts).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('Novo Aluno');
    expect(wrapper.find('[data-testId="student-form"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="student-workouts-empty"]').exists()).toBe(true);
  });

  it('deve exibir StudentFormSkeleton enquanto carrega os treinos', async () => {
    let resolveWorkouts!: (value: { statusCode: number; data: typeof mockWorkouts }) => void;
    vi.mocked(getWorkouts).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveWorkouts = resolve;
      })
    );

    const wrapper = mount(NewStudentPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          TrashSVG: true,
          ExerciseSVG: true,
          EyeSVG: true,
          CloseEye: true,
          CheckboxSVG: true,
        },
      },
    });

    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testId="student-form-loading"]').exists()).toBe(true);

    resolveWorkouts({
      statusCode: 200,
      data: mockWorkouts,
    });
    await flushPromises();

    expect(wrapper.find('[data-testId="student-form-loading"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="student-form"]').exists()).toBe(true);
  });

  it('deve cadastrar o aluno e redirecionar para a listagem', async () => {
    vi.mocked(createUser).mockResolvedValue({
      id: 200,
      userName: 'jNeto',
      email: 'jneto@email.com',
      global: { id: 15, name: 'João Neto', userId: 200, personalId: 1 },
    });

    const wrapper = await mountPage();

    await wrapper.find('input[name="student-name"]').setValue('João Neto');
    await wrapper.find('input[name="student-username"]').setValue('jNeto');
    await wrapper.find('input[name="student-email"]').setValue('jneto@email.com');
    await wrapper.find('input[name="student-password"]').setValue('senha123');
    await wrapper.find('input[name="student-confirm-password"]').setValue('senha123');
    await wrapper.find('[data-testId="student-form"]').trigger('submit');
    await flushPromises();

    expect(createUser).toHaveBeenCalledWith({
      name: 'João Neto',
      userName: 'jNeto',
      email: 'jneto@email.com',
      password: 'senha123',
    });
    expect(setWorkoutUser).not.toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith('Aluno cadastrado com sucesso!');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');
  });

  it('deve retornar para a listagem ao clicar em Voltar ou Cancelar', async () => {
    const wrapper = await mountPage();

    await wrapper.find('[data-testId="back-to-students-link"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');

    pushMock.mockClear();

    await wrapper.find('[data-testId="cancel-student-form-button"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');
  });
});
