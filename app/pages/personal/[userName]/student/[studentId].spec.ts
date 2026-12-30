import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { toast } from 'vue3-toastify';
import EditStudentPage from './[studentId].vue';
import { deleteUser, getUser, updateUser } from '~/services/user';
import { deleteWorkoutUser, setWorkoutUser } from '~/services/personal';
import { getWorkouts } from '~/services/workout';

const { pushMock, routeMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  routeMock: {
    params: { userName: 'togarci', studentId: '101' },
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
  deleteUser: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
}));

vi.mock('~/services/personal', () => ({
  deleteWorkoutUser: vi.fn(),
  reorderWorkoutUser: vi.fn(),
  setWorkoutUser: vi.fn(),
}));

vi.mock('~/services/workout', () => ({
  getWorkouts: vi.fn(),
}));

describe('EditStudentPage', () => {
  const mockWorkouts = [
    { id: 1, name: 'Treino A', description: 'Peito e tríceps', exercises: [] },
    { id: 2, name: 'Treino B', description: 'Costas e bíceps', exercises: [] },
  ];

  const mockStudentDetail = {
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
            name: 'Treino A',
            description: 'Peito e tríceps',
          },
        },
      ],
    },
  };

  const mountPage = async () => {
    const wrapper = mount(EditStudentPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          CloseSVG: true,
          TrashSVG: true,
          ExerciseSVG: true,
          CheckboxSVG: true,
        },
      },
    });
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    routeMock.params = { userName: 'togarci', studentId: '101' };

    vi.mocked(getUser).mockResolvedValue({
      statusCode: 200,
      data: mockStudentDetail,
    });
    vi.mocked(getWorkouts).mockResolvedValue({
      statusCode: 200,
      data: mockWorkouts,
    });
  });

  it('deve carregar os detalhes do aluno e renderizar o formulário preenchido', async () => {
    const wrapper = await mountPage();

    expect(getUser).toHaveBeenCalledWith(101);
    expect(getWorkouts).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testId="student-form"]').exists()).toBe(true);

    const nameInput = wrapper.find('input[name="student-name"]');
    expect((nameInput.element as HTMLInputElement).value).toBe('Lucas Mendes');
    expect(wrapper.findAll('[data-testId="student-assigned-workout-item"]').length).toBe(1);
  });

  it('deve exibir StudentFormSkeleton enquanto estiver carregando o aluno', async () => {
    let resolveUser!: (value: { statusCode: number; data: typeof mockStudentDetail }) => void;
    vi.mocked(getUser).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveUser = resolve;
      })
    );

    const wrapper = mount(EditStudentPage, {
      global: {
        stubs: {
          ArrowLeft: true,
          CloseSVG: true,
          TrashSVG: true,
          ExerciseSVG: true,
          CheckboxSVG: true,
        },
      },
    });

    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testId="student-form-loading"]').exists()).toBe(true);

    resolveUser({
      statusCode: 200,
      data: mockStudentDetail,
    });
    await flushPromises();

    expect(wrapper.find('[data-testId="student-form-loading"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="student-form"]').exists()).toBe(true);
  });

  it('deve exibir estado inválido quando studentId na URL não for numérico positivo', async () => {
    routeMock.params = { userName: 'togarci', studentId: 'invalido' };

    const wrapper = await mountPage();

    expect(getUser).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testId="edit-student-invalid"]').exists()).toBe(true);

    await wrapper.find('[data-testId="back-to-students-button"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');
  });

  it('deve exibir estado de erro com retry se falhar ao carregar o aluno', async () => {
    vi.mocked(getUser).mockRejectedValueOnce(new Error('Falha na API'));

    const wrapper = await mountPage();

    expect(wrapper.find('[data-testId="edit-student-error"]').exists()).toBe(true);
    expect(toast.error).toHaveBeenCalled();

    await wrapper.find('[data-testId="retry-load-student-button"]').trigger('click');
    await flushPromises();

    expect(getUser).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[data-testId="student-form"]').exists()).toBe(true);
  });

  it('deve atualizar o aluno e redirecionar para a listagem ao salvar', async () => {
    vi.mocked(updateUser).mockResolvedValue({
      id: 101,
      userName: 'lucas.atualizado',
      email: 'lucas.novo@email.com',
      global: { id: 1, name: 'Lucas Atualizado', userId: 101, personalId: 1 },
    });

    const wrapper = await mountPage();

    await wrapper.find('input[name="student-name"]').setValue('Lucas Atualizado');
    await wrapper.find('input[name="student-username"]').setValue('lucas.atualizado');
    await wrapper.find('input[name="student-email"]').setValue('lucas.novo@email.com');
    await wrapper.find('[data-testId="student-form"]').trigger('submit');
    await flushPromises();

    expect(updateUser).toHaveBeenCalledWith({
      id: 101,
      name: 'Lucas Atualizado',
      userName: 'lucas.atualizado',
      email: 'lucas.novo@email.com',
    });
    expect(deleteWorkoutUser).not.toHaveBeenCalled();
    expect(setWorkoutUser).not.toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith('Aluno atualizado com sucesso!');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');
  });

  it('deve confirmar e deletar o aluno, redirecionando para a listagem', async () => {
    vi.mocked(deleteUser).mockResolvedValue({
      status: 'user deleted',
    });

    const wrapper = await mountPage();

    await wrapper.find('[data-testId="delete-student-button"]').trigger('click');
    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(true);
    expect(deleteUser).not.toHaveBeenCalled();

    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');
    await flushPromises();

    expect(deleteUser).toHaveBeenCalledWith(101);
    expect(toast.success).toHaveBeenCalledWith('Aluno excluído com sucesso!');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');
  });

  it('deve voltar para a listagem ao clicar em Voltar ou Cancelar', async () => {
    const wrapper = await mountPage();

    await wrapper.find('[data-testId="back-to-students-link"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');

    pushMock.mockClear();

    await wrapper.find('[data-testId="cancel-student-form-button"]').trigger('click');
    expect(pushMock).toHaveBeenCalledWith('/personal/togarci');
  });
});
