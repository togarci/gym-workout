import { describe, it, expect, vi, beforeEach } from 'vitest';
import { toast } from 'vue3-toastify';
import { useEditStudent } from './useEditStudent';
import { createUser, deleteUser, getUser, updateUser } from '~/services/user';
import { deleteWorkoutUser, reorderWorkoutUser, setWorkoutUser } from '~/services/personal';
import { getWorkouts } from '~/services/workout';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/user', () => ({
  createUser: vi.fn(),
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

describe('useEditStudent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve carregar treinos disponíveis em loadWorkouts', async () => {
    const workouts = [{ id: 1, name: 'Treino A', description: 'Peito', exercises: [] }];
    vi.mocked(getWorkouts).mockResolvedValue({ statusCode: 200, data: workouts });

    const { loadWorkouts, availableWorkouts, isLoading } = useEditStudent();
    const result = await loadWorkouts();

    expect(result).toEqual(workouts);
    expect(availableWorkouts.value).toEqual(workouts);
    expect(isLoading.value).toBe(false);
  });

  it('deve retornar lista vazia em loadWorkouts quando API retornar 404', async () => {
    vi.mocked(getWorkouts).mockRejectedValue({ response: { status: 404 } });

    const { loadWorkouts, availableWorkouts } = useEditStudent();
    const result = await loadWorkouts();

    expect(result).toEqual([]);
    expect(availableWorkouts.value).toEqual([]);
  });

  it('deve carregar detalhes do aluno e treinos disponíveis em loadStudentData', async () => {
    const studentDetail = {
      id: 101,
      userName: 'lucas.mendes',
      email: 'lucas@email.com',
      global: {
        id: 1,
        name: 'Lucas Mendes',
        userId: 101,
        personalId: 1,
        workouts: [],
      },
    };
    const workouts = [{ id: 1, name: 'Treino A', description: 'Peito', exercises: [] }];

    vi.mocked(getUser).mockResolvedValue({ statusCode: 200, data: studentDetail });
    vi.mocked(getWorkouts).mockResolvedValue({ statusCode: 200, data: workouts });

    const { loadStudentData, availableWorkouts, loadError, isLoading } = useEditStudent();
    const result = await loadStudentData(101);

    expect(result).toEqual(studentDetail);
    expect(availableWorkouts.value).toEqual(workouts);
    expect(loadError.value).toBeNull();
    expect(isLoading.value).toBe(false);
  });

  it('deve tratar 404 na busca de treinos sem falhar o carregamento do aluno', async () => {
    const studentDetail = {
      id: 101,
      userName: 'lucas.mendes',
      email: 'lucas@email.com',
      global: {
        id: 1,
        name: 'Lucas Mendes',
        userId: 101,
        personalId: 1,
        workouts: [],
      },
    };

    vi.mocked(getUser).mockResolvedValue({ statusCode: 200, data: studentDetail });
    vi.mocked(getWorkouts).mockRejectedValue({ response: { status: 404 } });

    const { loadStudentData, availableWorkouts, loadError } = useEditStudent();
    const result = await loadStudentData(101);

    expect(result).toEqual(studentDetail);
    expect(availableWorkouts.value).toEqual([]);
    expect(loadError.value).toBeNull();
  });

  it('deve definir loadError e exibir toast quando falhar ao carregar aluno', async () => {
    vi.mocked(getUser).mockRejectedValue(new Error('Erro ao carregar aluno'));
    vi.mocked(getWorkouts).mockResolvedValue({ statusCode: 200, data: [] });

    const { loadStudentData, loadError } = useEditStudent();
    const result = await loadStudentData(101);

    expect(result).toBeNull();
    expect(loadError.value).toBe('Erro ao carregar aluno');
    expect(toast.error).toHaveBeenCalledWith('Erro ao carregar aluno');
  });

  it('deve criar aluno e vincular treinos selecionados quando informados', async () => {
    const createdUser = {
      id: 200,
      userName: 'novo.aluno',
      email: 'novo@email.com',
      global: { id: 15, name: 'Novo Aluno', userId: 200, personalId: 1 },
    };

    vi.mocked(createUser).mockResolvedValue(createdUser);
    vi.mocked(setWorkoutUser).mockResolvedValue({
      statusCode: 201,
      data: [],
      message: 'Treinos vinculados.',
    });

    const { createStudent, isSaving } = useEditStudent();
    const result = await createStudent(
      {
        name: 'Novo Aluno',
        userName: 'novo.aluno',
        email: 'novo@email.com',
        password: 'password123',
      },
      [1, 2]
    );

    expect(result).toEqual(createdUser);
    expect(setWorkoutUser).toHaveBeenCalledWith({ globalId: 15, workoutIds: [1, 2] });
    expect(toast.success).toHaveBeenCalledWith('Aluno cadastrado com sucesso!');
    expect(isSaving.value).toBe(false);
  });

  it('deve exibir mensagem de conflito ao receber 409 ao criar aluno', async () => {
    vi.mocked(createUser).mockRejectedValue({ response: { status: 409 } });

    const { createStudent } = useEditStudent();
    const result = await createStudent({
      userName: 'duplicado',
      email: 'dup@email.com',
      password: 'password123',
    });

    expect(result).toBeNull();
    expect(toast.error).toHaveBeenCalledWith(
      'Já existe um usuário com este nome de usuário ou e-mail.'
    );
  });

  it('deve atualizar aluno e sincronizar adição e remoção de treinos', async () => {
    const updatedUser = {
      id: 101,
      userName: 'lucas.atualizado',
      email: 'lucas.novo@email.com',
      global: { id: 1, name: 'Lucas Atualizado', userId: 101, personalId: 1 },
    };

    vi.mocked(updateUser).mockResolvedValue(updatedUser);
    vi.mocked(deleteWorkoutUser).mockResolvedValue({ statusCode: 200, message: 'ok' });
    vi.mocked(setWorkoutUser).mockResolvedValue({ statusCode: 201, data: [], message: 'ok' });
    vi.mocked(reorderWorkoutUser).mockResolvedValue({ statusCode: 200, message: 'ok' });

    const { saveStudent } = useEditStudent();
    const result = await saveStudent(
      101,
      1,
      {
        name: 'Lucas Atualizado',
        userName: 'lucas.atualizado',
        email: 'lucas.novo@email.com',
      },
      {
        addedWorkoutIds: [2],
        removedWorkoutUserIds: [501],
        orderChanged: true,
      },
      [2]
    );

    expect(updateUser).toHaveBeenCalledWith({
      id: 101,
      name: 'Lucas Atualizado',
      userName: 'lucas.atualizado',
      email: 'lucas.novo@email.com',
    });
    expect(deleteWorkoutUser).toHaveBeenCalledWith(501);
    expect(setWorkoutUser).toHaveBeenCalledWith({ globalId: 1, workoutIds: [2] });
    expect(reorderWorkoutUser).toHaveBeenCalledWith({ globalId: 1, workoutIds: [2] });
    expect(toast.success).toHaveBeenCalledWith('Aluno atualizado com sucesso!');
    expect(result).toEqual(updatedUser);
  });

  it('não deve alterar vínculos de treinos quando updateUser falhar', async () => {
    vi.mocked(updateUser).mockRejectedValue({ response: { status: 409 } });

    const { saveStudent } = useEditStudent();
    const result = await saveStudent(
      101,
      1,
      { userName: 'duplicado', email: 'dup@email.com' },
      { addedWorkoutIds: [2], removedWorkoutUserIds: [501] }
    );

    expect(result).toBeNull();
    expect(deleteWorkoutUser).not.toHaveBeenCalled();
    expect(setWorkoutUser).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(
      'Já existe um usuário com este nome de usuário ou e-mail.'
    );
  });

  it('deve excluir aluno com sucesso e exibir toast', async () => {
    vi.mocked(deleteUser).mockResolvedValue({ status: 'user deleted' });

    const { removeStudent, isDeleting } = useEditStudent();
    const result = await removeStudent(101);

    expect(deleteUser).toHaveBeenCalledWith(101);
    expect(isDeleting.value).toBe(false);
    expect(result).toBe(true);
    expect(toast.success).toHaveBeenCalledWith('Aluno excluído com sucesso!');
  });

  it('deve exibir toast de erro e retornar false ao falhar ao excluir aluno', async () => {
    vi.mocked(deleteUser).mockRejectedValue(new Error('Falha ao excluir'));

    const { removeStudent, isDeleting } = useEditStudent();
    const result = await removeStudent(101);

    expect(isDeleting.value).toBe(false);
    expect(result).toBe(false);
    expect(toast.error).toHaveBeenCalledWith('Falha ao excluir');
  });
});
