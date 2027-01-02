<script lang="ts" setup>
import { computed, toRef, watch } from 'vue';
import type { WorkoutListItem } from '~/services/workout';
import { useSearchFilter } from '~/composables/useSearchFilter';

const isOpen = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    availableWorkouts?: WorkoutListItem[];
    selectedWorkoutIds?: number[];
    disabled?: boolean;
  }>(),
  {
    availableWorkouts: () => [],
    selectedWorkoutIds: () => [],
    disabled: false,
  }
);

const emits = defineEmits<{
  toggleWorkout: [workout: WorkoutListItem];
}>();

const availableWorkoutsRef = toRef(props, 'availableWorkouts');

const { searchQuery, filteredItems: filteredWorkouts, clearSearch } = useSearchFilter(
  availableWorkoutsRef,
  (workout, query) =>
    workout.name.toLowerCase().includes(query) ||
    Boolean(workout.description && workout.description.toLowerCase().includes(query))
);

const selectedWorkoutIdSet = computed(() => new Set(props.selectedWorkoutIds));

watch(isOpen, (open) => {
  if (!open) {
    clearSearch();
  }
});

function handleToggleWorkout(workout: WorkoutListItem) {
  if (props.disabled) return;
  emits('toggleWorkout', workout);
}

function closeModal() {
  isOpen.value = false;
}
</script>

<template>
  <Modal
    v-model="isOpen"
    :title="`Selecionar treinos (${selectedWorkoutIds.length})`"
  >
    <div
      data-testId="student-workouts-selector"
      class="flex flex-col gap-3"
    >
      <Input
        v-model="searchQuery"
        name="buscar-treino-aluno"
        placeholder="Buscar treino pelo nome ou descrição..."
      />

      <div
        v-if="filteredWorkouts.length > 0"
        data-testId="student-selectable-workouts-list"
        class="flex flex-col gap-3 max-h-72 overflow-y-auto p-1"
      >
        <div
          v-for="workout in filteredWorkouts"
          :key="workout.id"
          data-testId="student-selectable-workout-item"
          class="flex flex-col px-3.5 py-3.5 sm:px-5 sm:py-4 glass-card-interactive rounded-[20px] gap-2 cursor-pointer"
          :class="
            selectedWorkoutIdSet.has(workout.id)
              ? 'border-secondary bg-secondary/10'
              : 'border-border hover:border-primary/50'
          "
          @click="handleToggleWorkout(workout)"
        >
          <div class="flex items-center justify-between w-full gap-3">
            <span
              data-testId="student-selectable-workout-name"
              class="line-clamp-1 font-semibold text-base text-text-primary"
            >
              {{ workout.name }}
            </span>

            <Checkbox
              :modelValue="selectedWorkoutIdSet.has(workout.id)"
              class="pointer-events-none shrink-0"
            />
          </div>

          <span
            v-if="workout.description"
            class="text-sm text-text-secondary line-clamp-2"
          >
            {{ workout.description }}
          </span>
        </div>
      </div>

      <EmptyState
        v-else
        variant="compact"
        :title="
          searchQuery.trim()
            ? 'Nenhum treino encontrado para a busca.'
            : 'Nenhum treino cadastrado no seu perfil.'
        "
        testId="student-selectable-workouts-empty"
      />

      <Button
        type="button"
        size="sm"
        isFull
        data-testId="close-assign-workouts-modal-button"
        @click="closeModal"
      >
        Concluir seleção
      </Button>
    </div>
  </Modal>
</template>
