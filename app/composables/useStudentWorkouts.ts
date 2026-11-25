import { ref } from 'vue';
import { toast } from 'vue3-toastify';
import { deleteWorkoutUser, setWorkoutUser } from '~/services/personal';
import type { PersonalStudentWorkoutItem } from '~/states/mockPersonalStudents';

function getErrorMessage(error: any, fallback: string) {
  return error?.response?.data?.message || error?.data?.message || error?.message || fallback;
}

export function getWorkoutRelationId(workout: PersonalStudentWorkoutItem) {
  return workout.workoutUserId ?? workout.id;
}

export function useStudentWorkouts() {
  const isSavingWorkouts = ref(false);
  const deletingWorkoutId = ref<number | null>(null);

  async function assignWorkouts(
    globalId: number,
    workoutIds: number[]
  ): Promise<PersonalStudentWorkoutItem[] | null> {
    if (workoutIds.length === 0 || isSavingWorkouts.value) return null;

    isSavingWorkouts.value = true;
    try {
      const response = await setWorkoutUser({ globalId, workoutIds });

      const createdWorkouts: PersonalStudentWorkoutItem[] = (response.data || []).map((item) => ({
        id: item.workout.id,
        workoutUserId: item.id,
        name: item.workout.name,
        description: item.workout.description,
        assignedAt: item.assignedAt,
      }));

      toast.success(response?.message || 'Treinos vinculados ao aluno com sucesso.');
      return createdWorkouts;
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Erro ao vincular os treinos ao aluno.'));
      return null;
    } finally {
      isSavingWorkouts.value = false;
    }
  }

  async function removeStudentWorkout(workout: PersonalStudentWorkoutItem): Promise<number | null> {
    if (deletingWorkoutId.value !== null) return null;

    const relationId = getWorkoutRelationId(workout);
    deletingWorkoutId.value = relationId;
    try {
      const response = await deleteWorkoutUser(relationId);
      toast.success(response?.message || 'Treino desvinculado do aluno com sucesso.');
      return relationId;
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Erro ao desvincular o treino do aluno.'));
      return null;
    } finally {
      deletingWorkoutId.value = null;
    }
  }

  return {
    isSavingWorkouts,
    deletingWorkoutId,
    assignWorkouts,
    removeStudentWorkout,
  };
}
