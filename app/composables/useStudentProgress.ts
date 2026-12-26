import { ref, toValue, type MaybeRefOrGetter } from 'vue';

const LEGACY_STORAGE_KEY = 'workoutData';

function getStorageKey(userName?: string) {
  const normalized = userName?.trim();
  return normalized ? `${LEGACY_STORAGE_KEY}:${normalized}` : LEGACY_STORAGE_KEY;
}

function parseWorkoutIds(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = parsed
      .map((item) => Number(item))
      .filter((id) => Number.isInteger(id) && id > 0);
    return Array.from(new Set(validIds));
  } catch {
    return [];
  }
}

export function useStudentProgress(userName?: MaybeRefOrGetter<string | undefined>) {
  const completedWorkoutIds = ref<number[]>([]);

  function resolveKey() {
    return getStorageKey(toValue(userName));
  }

  function loadCompletedWorkouts(): number[] {
    if (typeof localStorage === 'undefined') {
      completedWorkoutIds.value = [];
      return [];
    }

    const key = resolveKey();
    const scopedRaw = localStorage.getItem(key);

    if (scopedRaw !== null) {
      completedWorkoutIds.value = parseWorkoutIds(scopedRaw);
      return completedWorkoutIds.value;
    }

    if (key !== LEGACY_STORAGE_KEY) {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw !== null) {
        const migrated = parseWorkoutIds(legacyRaw);
        localStorage.setItem(key, JSON.stringify(migrated));
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        completedWorkoutIds.value = migrated;
        return migrated;
      }
    }

    completedWorkoutIds.value = [];
    return [];
  }

  function persist(ids: number[]) {
    const uniqueIds = Array.from(new Set(ids));
    completedWorkoutIds.value = uniqueIds;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(resolveKey(), JSON.stringify(uniqueIds));
    }
  }

  function resetProgress() {
    completedWorkoutIds.value = [];
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(resolveKey());
    }
  }

  function markWorkoutCompleted(workoutId: number) {
    if (!Number.isInteger(workoutId) || workoutId <= 0) return;
    const current = loadCompletedWorkouts();
    persist([...current, workoutId]);
  }

  function syncWithWorkouts(workouts: { id: number }[]) {
    const current = loadCompletedWorkouts();
    if (
      workouts.length > 0 &&
      workouts.every((workout) => current.includes(workout.id))
    ) {
      resetProgress();
    }
  }

  function getNextWorkoutId(workouts: { id: number }[]): number | undefined {
    return workouts.find((workout) => !completedWorkoutIds.value.includes(workout.id))?.id;
  }

  return {
    completedWorkoutIds,
    loadCompletedWorkouts,
    markWorkoutCompleted,
    syncWithWorkouts,
    resetProgress,
    getNextWorkoutId,
  };
}
