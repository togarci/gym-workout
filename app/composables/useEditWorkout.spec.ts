import { describe, it, expect, vi, beforeEach } from 'vitest';
import { toast } from 'vue3-toastify';
import { useEditWorkout } from './useEditWorkout';
import {
  deleteWorkout,
  getWorkout,
  registerWorkout,
  updateWorkout,
  type WorkoutListItem,
} from '~/services/workout';
import { getExercises } from '~/services/exercise';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/workout', () => ({
  deleteWorkout: vi.fn(),
  getWorkout: vi.fn(),
  registerWorkout: vi.fn(),
  updateWorkout: vi.fn(),
}));

vi.mock('~/services/exercise', () => ({
  getExercises: vi.fn(),
}));

describe('useEditWorkout', () => {
  const workoutItem: WorkoutListItem = {
    id: 10,
    name: 'Treino A',
    description: 'Peito e tríceps',
    _count: { exercises: 1, globals: 2 },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve carregar detalhes do treino e exercícios disponíveis', async () => {
    const detail = {
      id: 10,
      name: 'Treino A',
      description: 'Peito e tríceps',
      personalId: 1,
      exercises: [],
    };
    const exercises = [{ id: 1, name: 'Supino Reto', muscleGroup: 'Peito' }];

    vi.mocked(getWorkout).mockResolvedValue({ statusCode: 200, data: detail });
    vi.mocked(getExercises).mockResolvedValue({ statusCode: 200, data: exercises });

    const { loadWorkoutData, availableExercises, loadError, isLoading } = useEditWorkout();
    const result = await loadWorkoutData(10);

    expect(result).toEqual(detail);
    expect(availableExercises.value).toEqual(exercises);
    expect(loadError.value).toBeNull();
    expect(isLoading.value).toBe(false);
  });

  it('deve tratar 404 na busca de exercícios sem falhar o carregamento do treino', async () => {
    const detail = {
      id: 10,
      name: 'Treino A',
      description: null,
      personalId: 1,
      exercises: [],
    };

    vi.mocked(getWorkout).mockResolvedValue({ statusCode: 200, data: detail });
    vi.mocked(getExercises).mockRejectedValue({ response: { status: 404 } });

    const { loadWorkoutData, availableExercises, loadError } = useEditWorkout();
    const result = await loadWorkoutData(10);

    expect(result).toEqual(detail);
    expect(availableExercises.value).toEqual([]);
    expect(loadError.value).toBeNull();
  });

  it('deve definir loadError e exibir toast quando falhar ao carregar treino', async () => {
    vi.mocked(getWorkout).mockRejectedValue(new Error('Erro ao carregar'));
    vi.mocked(getExercises).mockResolvedValue({ statusCode: 200, data: [] });

    const { loadWorkoutData, loadError } = useEditWorkout();
    const result = await loadWorkoutData(10);

    expect(result).toBeNull();
    expect(loadError.value).toBe('Erro ao carregar');
    expect(toast.error).toHaveBeenCalledWith('Erro ao carregar');
  });

  it('deve salvar alterações do treino, exibir toast de sucesso e retornar WorkoutListItem atualizado', async () => {
    vi.mocked(updateWorkout).mockResolvedValue({
      statusCode: 200,
      message: 'Atualizado!',
      data: {
        id: 10,
        name: 'Treino A - Novo',
        description: 'Descrição nova',
        personalId: 1,
        exercises: [
          {
            id: 1,
            workoutId: 10,
            exerciseId: 1,
            sets: 3,
            reps: '12',
            order: 0,
            tags: [],
          },
        ],
      },
    });

    const { saveWorkout, isSaving } = useEditWorkout();
    const result = await saveWorkout(workoutItem, {
      name: 'Treino A - Novo',
      description: 'Descrição nova',
      exercises: [{ exerciseId: 1, sets: 3, reps: '12', order: 0, tags: [] }],
    });

    expect(isSaving.value).toBe(false);
    expect(toast.success).toHaveBeenCalledWith('Atualizado!');
    expect(result).toEqual({
      id: 10,
      name: 'Treino A - Novo',
      description: 'Descrição nova',
      _count: { exercises: 1, globals: 2 },
    });
  });

  it('deve exibir toast de erro e retornar null ao falhar ao salvar', async () => {
    vi.mocked(updateWorkout).mockRejectedValue(new Error('Falha ao salvar'));

    const { saveWorkout } = useEditWorkout();
    const result = await saveWorkout(workoutItem, { name: 'Treino A' });

    expect(result).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('Falha ao salvar');
  });

  it('deve carregar apenas os exercícios disponíveis em loadExercises', async () => {
    const exercises = [{ id: 1, name: 'Supino Reto', muscleGroup: 'Peito' }];
    vi.mocked(getExercises).mockResolvedValue({ statusCode: 200, data: exercises });

    const { loadExercises, availableExercises, isLoading } = useEditWorkout();
    const result = await loadExercises();

    expect(result).toEqual(exercises);
    expect(availableExercises.value).toEqual(exercises);
    expect(isLoading.value).toBe(false);
  });

  it('deve retornar lista vazia em loadExercises quando API retornar 404', async () => {
    vi.mocked(getExercises).mockRejectedValue({ response: { status: 404 } });

    const { loadExercises, availableExercises } = useEditWorkout();
    const result = await loadExercises();

    expect(result).toEqual([]);
    expect(availableExercises.value).toEqual([]);
  });

  it('deve criar treino, exibir toast de sucesso e retornar WorkoutListItem', async () => {
    vi.mocked(registerWorkout).mockResolvedValue({
      statusCode: 201,
      message: 'Treino cadastrado com sucesso!',
      data: {
        id: 20,
        name: 'Treino C - Pernas',
        description: 'Quadríceps e posterior',
        personalId: 1,
        exercises: [
          {
            id: 2,
            workoutId: 20,
            exerciseId: 1,
            sets: 4,
            reps: '10',
            order: 0,
            tags: [],
          },
        ],
      },
    });

    const { createWorkout, isSaving } = useEditWorkout();
    const result = await createWorkout({
      name: 'Treino C - Pernas',
      description: 'Quadríceps e posterior',
      exercises: [{ exerciseId: 1, sets: 4, reps: '10', order: 0, tags: [] }],
    });

    expect(isSaving.value).toBe(false);
    expect(toast.success).toHaveBeenCalledWith('Treino cadastrado com sucesso!');
    expect(result).toEqual({
      id: 20,
      name: 'Treino C - Pernas',
      description: 'Quadríceps e posterior',
      _count: { exercises: 1, globals: 0 },
    });
  });

  it('deve exibir toast de erro e retornar null ao falhar ao criar treino', async () => {
    vi.mocked(registerWorkout).mockRejectedValue(new Error('Erro ao criar'));

    const { createWorkout } = useEditWorkout();
    const result = await createWorkout({ name: 'Treino C' });

    expect(result).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('Erro ao criar');
  });

  it('deve deletar treino com sucesso e exibir toast', async () => {
    vi.mocked(deleteWorkout).mockResolvedValue({
      statusCode: 200,
      message: 'Treino deletado com sucesso.',
    });

    const { removeWorkout, isDeleting } = useEditWorkout();
    const result = await removeWorkout(10);

    expect(deleteWorkout).toHaveBeenCalledWith(10);
    expect(isDeleting.value).toBe(false);
    expect(result).toBe(true);
    expect(toast.success).toHaveBeenCalledWith('Treino deletado com sucesso.');
  });

  it('deve exibir toast de erro e retornar false ao falhar ao deletar treino', async () => {
    vi.mocked(deleteWorkout).mockRejectedValue(new Error('Erro ao deletar'));

    const { removeWorkout, isDeleting } = useEditWorkout();
    const result = await removeWorkout(10);

    expect(isDeleting.value).toBe(false);
    expect(result).toBe(false);
    expect(toast.error).toHaveBeenCalledWith('Erro ao deletar');
  });
});
