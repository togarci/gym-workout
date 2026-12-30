import { ref, shallowRef } from 'vue';
import { toast } from 'vue3-toastify';
import {
  createUser,
  deleteUser,
  getUser,
  updateUser,
  type CreateUserPayload,
  type StudentDetail,
  type UpdateUserPayload,
  type User,
} from '~/services/user';
import { deleteWorkoutUser, reorderWorkoutUser, setWorkoutUser } from '~/services/personal';
import { getWorkouts, type WorkoutListItem } from '~/services/workout';
import type { StudentWorkoutDiff } from '~/types/student';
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

export function useEditStudent() {
  const isLoading = ref(false);
  const isSaving = ref(false);
  const isDeleting = ref(false);
  const loadError = ref<string | null>(null);
  const availableWorkouts = shallowRef<WorkoutListItem[]>([]);

  function resetLoadError() {
    loadError.value = null;
  }

  async function loadWorkouts(): Promise<WorkoutListItem[]> {
    isLoading.value = true;
    loadError.value = null;

    try {
      const response = await getWorkouts();
      availableWorkouts.value = response.data || [];
      return availableWorkouts.value;
    } catch (error: unknown) {
      const status = getApiErrorStatus(error);
      if (status !== 404) {
        console.error('Error fetching workouts:', error);
      }
      availableWorkouts.value = [];
      return [];
    } finally {
      isLoading.value = false;
    }
  }

  async function loadStudentData(userId: number): Promise<StudentDetail | null> {
    isLoading.value = true;
    loadError.value = null;

    try {
      const [userResult, workoutsResult] = await Promise.allSettled([
        getUser(userId),
        getWorkouts(),
      ]);

      if (workoutsResult.status === 'fulfilled') {
        availableWorkouts.value = workoutsResult.value.data || [];
      } else {
        const status = getApiErrorStatus(workoutsResult.reason);
        if (status !== 404) {
          console.error('Error fetching workouts:', workoutsResult.reason);
        }
        availableWorkouts.value = [];
      }

      if (userResult.status === 'rejected') {
        throw userResult.reason;
      }

      return userResult.value.data;
    } catch (error: unknown) {
      console.error('Error loading student details:', error);
      const message = getApiErrorMessage(error, 'Não foi possível carregar os dados do aluno.');
      loadError.value = message;
      notifyError(message);
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function createStudent(
    payload: CreateUserPayload,
    workoutIds: number[] = []
  ): Promise<User | null> {
    if (isSaving.value) return null;

    isSaving.value = true;
    try {
      const createdUser = await createUser(payload);

      if (workoutIds.length > 0 && createdUser.global?.id) {
        try {
          await setWorkoutUser({
            globalId: createdUser.global.id,
            workoutIds,
          });
        } catch (workoutError: unknown) {
          console.error('Error assigning workouts to created student:', workoutError);
          notifyError(
            getApiErrorMessage(
              workoutError,
              'Aluno cadastrado, mas não foi possível vincular os treinos selecionados.'
            )
          );
          return createdUser;
        }
      }

      notifySuccess('Aluno cadastrado com sucesso!');
      return createdUser;
    } catch (error: unknown) {
      const status = getApiErrorStatus(error);
      notifyError(
        status === 409
          ? 'Já existe um usuário com este nome de usuário ou e-mail.'
          : getApiErrorMessage(error, 'Não foi possível cadastrar o aluno.')
      );
      return null;
    } finally {
      isSaving.value = false;
    }
  }

  async function saveStudent(
    userId: number,
    globalId: number | null,
    payload: Omit<UpdateUserPayload, 'id'>,
    workoutDiff?: StudentWorkoutDiff,
    orderedWorkoutIds: number[] = []
  ): Promise<User | null> {
    if (isSaving.value) return null;

    isSaving.value = true;
    try {
      const updatedUser = await updateUser({ id: userId, ...payload });

      const removedIds = workoutDiff?.removedWorkoutUserIds ?? [];
      const addedIds = workoutDiff?.addedWorkoutIds ?? [];

      if (removedIds.length > 0) {
        await Promise.all(removedIds.map((relationId) => deleteWorkoutUser(relationId)));
      }

      if (addedIds.length > 0 && globalId) {
        await setWorkoutUser({ globalId, workoutIds: addedIds });
      }

      const shouldPersistSort =
        Boolean(globalId) &&
        orderedWorkoutIds.length > 0 &&
        (Boolean(workoutDiff?.orderChanged) || addedIds.length > 0 || removedIds.length > 0);

      if (shouldPersistSort && globalId) {
        await reorderWorkoutUser({ globalId, workoutIds: orderedWorkoutIds });
      }

      notifySuccess('Aluno atualizado com sucesso!');
      return updatedUser;
    } catch (error: unknown) {
      const status = getApiErrorStatus(error);
      notifyError(
        status === 409
          ? 'Já existe um usuário com este nome de usuário ou e-mail.'
          : getApiErrorMessage(error, 'Não foi possível atualizar o aluno.')
      );
      return null;
    } finally {
      isSaving.value = false;
    }
  }

  async function removeStudent(userId: number): Promise<boolean> {
    if (isDeleting.value) return false;

    isDeleting.value = true;
    try {
      await deleteUser(userId);
      notifySuccess('Aluno excluído com sucesso!');
      return true;
    } catch (error: unknown) {
      notifyError(getApiErrorMessage(error, 'Não foi possível excluir o aluno.'));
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
    availableWorkouts,
    resetLoadError,
    loadWorkouts,
    loadStudentData,
    createStudent,
    saveStudent,
    removeStudent,
  };
}
