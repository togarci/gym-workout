import { shallowRef, ref } from 'vue';
import { toast } from 'vue3-toastify';
import {
  deleteWorkout,
  getWorkout,
  registerWorkout,
  updateWorkout,
  type CreateWorkoutPayload,
  type UpdateWorkoutPayload,
  type WorkoutDetail,
} from '~/services/workout';
import { getExercises, type Exercise } from '~/services/exercise';
import { getApiErrorMessage, getApiErrorStatus } from '~/utils/error';

function notifySuccess(message: string) {
  if (import.meta.client) {
    toast.success(message);
  }
}

function notifyError(message: string) {
  if (import.meta.client) {
    toast.error(message);
  }
}

export function useEditWorkout() {
  const isLoading = ref(false);
  const isSaving = ref(false);
  const isDeleting = ref(false);
  const loadError = ref<string | null>(null);
  const availableExercises = shallowRef<Exercise[]>([]);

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
    } catch (error: unknown) {
      const status = getApiErrorStatus(error);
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
    } catch (error: unknown) {
      console.error('Error loading workout details:', error);
      const message = getApiErrorMessage(error, 'Não foi possível carregar os dados do treino.');
      loadError.value = message;
      notifyError(message);
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function createWorkout(payload: CreateWorkoutPayload): Promise<WorkoutDetail | null> {
    if (isSaving.value) return null;

    isSaving.value = true;
    try {
      const response = await registerWorkout(payload);

      notifySuccess(response.message || 'Treino cadastrado com sucesso!');
      return response.data;
    } catch (error: unknown) {
      notifyError(getApiErrorMessage(error, 'Não foi possível cadastrar o treino.'));
      return null;
    } finally {
      isSaving.value = false;
    }
  }

  async function saveWorkout(
    workoutId: number,
    payload: UpdateWorkoutPayload
  ): Promise<WorkoutDetail | null> {
    if (isSaving.value) return null;

    isSaving.value = true;
    try {
      const response = await updateWorkout(workoutId, payload);

      notifySuccess(response.message || 'Treino atualizado com sucesso!');
      return response.data;
    } catch (error: unknown) {
      notifyError(getApiErrorMessage(error, 'Não foi possível atualizar o treino.'));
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
      notifySuccess(response.message || 'Treino deletado com sucesso!');
      return true;
    } catch (error: unknown) {
      notifyError(getApiErrorMessage(error, 'Não foi possível deletar o treino.'));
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
