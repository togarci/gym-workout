import { shallowRef, ref } from 'vue';
import { defineStore } from 'pinia';
import { getWorkouts, getWorkout, type Workout } from '~/services/workout';
import { getApiErrorMessage, getApiErrorStatus } from '~/utils/error';

export const useWorkoutStore = defineStore('workout', () => {
  const workouts = shallowRef<Workout[]>([]);
  const isLoading = ref<boolean>(false);
  const error = ref<string | null>(null);

  async function fetchWorkouts() {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await getWorkouts();
      workouts.value = response.data || [];
    } catch (err: unknown) {
      const status = getApiErrorStatus(err);
      if (status !== 404) {
        console.error('Error fetching workouts in store:', err);
        error.value = getApiErrorMessage(err, 'Erro ao carregar treinos.');
      }
      workouts.value = [];
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchWorkoutById(id: number) {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await getWorkout(id);
      return response.data;
    } catch (err: unknown) {
      console.error('Error fetching workout by ID in store:', err);
      error.value = getApiErrorMessage(err, 'Erro ao carregar treino.');
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  function clearWorkouts() {
    workouts.value = [];
    error.value = null;
  }

  return {
    workouts,
    isLoading,
    error,
    fetchWorkouts,
    fetchWorkoutById,
    clearWorkouts,
  };
});
