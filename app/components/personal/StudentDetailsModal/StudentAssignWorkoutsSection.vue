<script lang="ts" setup>
import { shallowRef, ref, computed, onMounted } from 'vue';
import { getWorkouts, type Workout } from '~/services/workout';
import { useSearchFilter } from '~/composables/useSearchFilter';

const emits = defineEmits<{
  back: [];
}>();

const props = defineProps<{ userWorkoutIds?: number[] }>();

const selectedWorkoutIds = defineModel<number[]>({ default: () => [] });

const isLoading = ref(false);
const workouts = shallowRef<Pick<Workout, 'id' | 'name' | 'description'>[]>([]);

const { searchQuery, filteredItems: filteredWorkouts } = useSearchFilter(
  workouts,
  (workout, query) =>
    workout.name.toLowerCase().includes(query) ||
    Boolean(workout.description && workout.description.toLowerCase().includes(query))
);

const selectedWorkoutIdSet = computed(() => new Set(selectedWorkoutIds.value));
const userWorkoutIdSet = computed(() => new Set(props.userWorkoutIds ?? []));

function toggleWorkout(workoutId: number) {
  if (selectedWorkoutIds.value.includes(workoutId)) {
    selectedWorkoutIds.value = selectedWorkoutIds.value.filter((id) => id !== workoutId);
  } else {
    selectedWorkoutIds.value = [...selectedWorkoutIds.value, workoutId];
  }
}

async function fetchPersonalWorkouts() {
  isLoading.value = true;
  try {
    const response = await getWorkouts();
    workouts.value = response.data || [];
  } catch {
    workouts.value = [];
  } finally {
    isLoading.value = false;
  }
}

onMounted(async () => {
  await fetchPersonalWorkouts();
});
</script>

<template>
  <div
    data-testId="student-assign-workouts-section"
    class="pt-4 border-t border-border flex flex-col gap-3"
  >
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-base font-semibold text-text-primary">Selecionar treinos ({{ selectedWorkoutIds.length }})</h3>

      <ActionButton
        testId="back-to-workouts-button"
        @click="emits('back')"
      >
        <ArrowLeft className="size-4 fill-current" />
        <span>Voltar</span>
      </ActionButton>
    </div>

    <Input
      v-model="searchQuery"
      name="buscar-treino-personal"
      placeholder="Buscar treino pelo nome..."
    />

    <div
      v-if="isLoading"
      data-testId="assign-workouts-loading"
      class="flex flex-col gap-3 max-h-72 overflow-y-auto p-1"
    >
      <ItemWorkoutSkeleton
        v-for="i in 3"
        :key="i"
      />
    </div>

    <div
      v-else-if="filteredWorkouts.length > 0"
      data-testId="assign-workouts-list"
      class="flex flex-col gap-3 max-h-72 overflow-y-auto p-1"
    >
      <StudentSelectableWorkoutItem
        v-for="workout in filteredWorkouts"
        :key="workout.id"
        :workout="workout"
        :isSelected="selectedWorkoutIdSet.has(workout.id)"
        :isDisabled="userWorkoutIdSet.has(workout.id)"
        @toggle="toggleWorkout"
      />
    </div>

    <EmptyState
      v-else
      variant="compact"
      :title="
        searchQuery.trim()
          ? 'Nenhum treino encontrado para a busca.'
          : 'Nenhum treino cadastrado no seu perfil.'
      "
      testId="assign-workouts-empty"
    />
  </div>
</template>
