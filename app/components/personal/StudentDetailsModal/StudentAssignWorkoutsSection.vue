<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { getWorkouts, type Workout } from '~/services/workout';

const emits = defineEmits<{
  (e: 'back'): void;
}>();

defineProps<{ userWorkoutIds?: number[] }>();

const selectedWorkoutIds = defineModel<number[]>({ default: () => [] });

const searchQuery = ref('');
const isLoading = ref(false);
const workouts = ref<Pick<Workout, 'id' | 'name' | 'description'>[]>([]);

const filteredWorkouts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return workouts.value;

  return workouts.value.filter(
    (workout) =>
      workout.name.toLowerCase().includes(query) ||
      (workout.description && workout.description.toLowerCase().includes(query))
  );
});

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

      <button
        type="button"
        data-testId="back-to-workouts-button"
        class="text-xs font-semibold text-background px-1.5 py-1 rounded-2xl bg-primary transition-colors flex items-center gap-1 cursor-pointer"
        @click="emits('back')"
      >
        <ArrowLeft className="size-4 fill-current" />
        <span>Voltar</span>
      </button>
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
        :isSelected="selectedWorkoutIds.includes(workout.id)"
        :isDisabled="userWorkoutIds?.includes(workout.id)"
        @toggle="toggleWorkout"
      />
    </div>

    <div
      v-else
      data-testId="assign-workouts-empty"
      class="p-6 rounded-xl border border-border bg-background flex items-center justify-center text-center"
    >
      <span class="text-text-secondary text-sm italic">
        {{ searchQuery.trim() ? 'Nenhum treino encontrado para a busca.' : 'Nenhum treino cadastrado no seu perfil.' }}
      </span>
    </div>
  </div>
</template>
