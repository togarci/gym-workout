import { describe, it, expect, beforeEach } from 'vitest';
import { useStudentProgress } from './useStudentProgress';

describe('useStudentProgress', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('deve isolar o progresso por usuário e deduplicar IDs', () => {
    const progressA = useStudentProgress('alice');
    const progressB = useStudentProgress('bob');

    progressA.markWorkoutCompleted(1);
    progressA.markWorkoutCompleted(1);
    progressA.markWorkoutCompleted(2);

    expect(progressA.completedWorkoutIds.value).toEqual([1, 2]);
    expect(progressB.loadCompletedWorkouts()).toEqual([]);
  });

  it('deve resetar o ciclo quando todos os treinos estiverem concluídos', () => {
    const progress = useStudentProgress('togarci');
    progress.markWorkoutCompleted(1);
    progress.markWorkoutCompleted(2);

    progress.syncWithWorkouts([{ id: 1 }, { id: 2 }]);

    expect(progress.completedWorkoutIds.value).toEqual([]);
    expect(localStorage.getItem('workoutData:togarci')).toBeNull();
  });

  it('deve retornar o próximo treino pendente com getNextWorkoutId', () => {
    const progress = useStudentProgress('togarci');
    progress.markWorkoutCompleted(1);

    expect(progress.getNextWorkoutId([{ id: 1 }, { id: 2 }, { id: 3 }])).toBe(2);
  });

  it('deve lidar com JSON corrompido no localStorage sem lançar erro', () => {
    localStorage.setItem('workoutData:togarci', '{json-invalido');
    const progress = useStudentProgress('togarci');

    expect(progress.loadCompletedWorkouts()).toEqual([]);
  });

  it('deve migrar a chave legada workoutData para a chave com escopo do usuário', () => {
    localStorage.setItem('workoutData', JSON.stringify([3, 3, 5]));
    const progress = useStudentProgress('togarci');

    expect(progress.loadCompletedWorkouts()).toEqual([3, 5]);
    expect(localStorage.getItem('workoutData')).toBeNull();
    expect(localStorage.getItem('workoutData:togarci')).toBe(JSON.stringify([3, 5]));
  });
});
