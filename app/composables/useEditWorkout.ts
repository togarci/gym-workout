import { ref } from 'vue';
import { toast } from 'vue3-toastify';
import {
  deleteWorkout,
  getWorkout,
  registerWorkout,
  updateWorkout,
  type CreateWorkoutPayload,
  type UpdateWorkoutPayload,
  type WorkoutDetail,
  type WorkoutListItem,
} from '~/services/workout';
import { getExercises, type Exercise } from '~/services/exercise';

function getErrorMessage(error: any, fallback: string) {
  return error?.response?.data?.message || error?.data?.message || error?.message || fallback;
}

export function useEditWorkout() {
  const isLoading = ref(false);
  const isSaving = ref(false);
  const isDeleting = ref(false);
  const loadError = ref<string | null>(null);
  const availableExercises = ref<Exercise[]>([]);

  function resetLoadError() {
    loadError.value = null;
  }

  async function loadExercises(): Promise<Exercise[]> {
    isLoading.value = true;
    loadError.value = null;

    try {
      const response = await getExercises();
      availableExercises.value = response.data || [];
      return availableExercises.value;
    } catch (error: any) {
      const status = error?.response?.status ?? error?.statusCode;
      if (status !== 404) {
        console.error('Error fetching exercises:', error);
      }
      availableExercises.value = [];
      return [];
    } finally {
      isLoading.value = false;
    }
  }

  async function loadWorkoutData(workoutId: number): Promise<WorkoutDetail | null> {
    isLoading.value = true;
    loadError.value = null;

    try {
      const [workoutResult, exercisesResult] = await Promise.allSettled([
        getWorkout(workoutId),
        getExercises(),
      ]);

      if (exercisesResult.status === 'fulfilled') {
        availableExercises.value = exercisesResult.value.data || [];
      } else {
        const status =
          exercisesResult.reason?.response?.status ?? exercisesResult.reason?.statusCode;
        if (status !== 404) {
          console.error('Error fetching exercises:', exercisesResult.reason);
        }
        availableExercises.value = [];
      }

      if (workoutResult.status === 'rejected') {
        throw workoutResult.reason;
      }

      return workoutResult.value.data;
    } catch (error: any) {
      console.error('Error loading workout details:', error);
      const message = getErrorMessage(error, 'Não foi possível carregar os dados do treino.');
      loadError.value = message;
      toast.error(message);
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function createWorkout(payload: CreateWorkoutPayload): Promise<WorkoutListItem | null> {
    if (isSaving.value) return null;

    isSaving.value = true;
    try {
      const response = await registerWorkout(payload);

      const created: WorkoutListItem = {
        id: response.data.id,
        name: response.data.name,
        description: response.data.description,
        _count: {
          exercises: response.data.exercises?.length ?? payload.exercises?.length ?? 0,
          globals: 0,
        },
      };

      toast.success(response.message || 'Treino cadastrado com sucesso!');
      return created;
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Não foi possível cadastrar o treino.'));
      return null;
    } finally {
      isSaving.value = false;
    }
  }

  async function saveWorkout(
    workout: WorkoutListItem,
    payload: UpdateWorkoutPayload
  ): Promise<WorkoutListItem | null> {
    if (isSaving.value) return null;

    isSaving.value = true;
    try {
      const response = await updateWorkout(workout.id, payload);

      const updated: WorkoutListItem = {
        id: response.data.id,
        name: response.data.name,
        description: response.data.description,
        _count: {
          exercises: response.data.exercises?.length ?? payload.exercises?.length ?? 0,
          globals: workout._count?.globals ?? 0,
        },
      };

      toast.success(response.message || 'Treino atualizado com sucesso!');
      return updated;
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Não foi possível atualizar o treino.'));
      return null;
    } finally {
      isSaving.value = false;
    }
  }

  async function removeWorkout(workoutId: number): Promise<boolean> {
    if (isDeleting.value) return false;

    isDeleting.value = true;
    try {
      const response = await deleteWorkout(workoutId);
      toast.success(response.message || 'Treino deletado com sucesso!');
      return true;
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Não foi possível deletar o treino.'));
      return false;
    } finally {
      isDeleting.value = false;
    }
  }

  return {
    isLoading,
    isSaving,
    isDeleting,
    loadError,
    availableExercises,
    resetLoadError,
    loadExercises,
    loadWorkoutData,
    createWorkout,
    saveWorkout,
    removeWorkout,
  };
}
