<script lang="ts" setup>
import { computed, ref } from 'vue';
import type { WorkoutListItem } from '~/services/workout';
import type { PersonalStudentWorkoutItem } from '~/types/student';

const props = withDefaults(
  defineProps<{
    availableWorkouts?: WorkoutListItem[];
    assignedWorkouts?: PersonalStudentWorkoutItem[];
    disabled?: boolean;
  }>(),
  {
    availableWorkouts: () => [],
    assignedWorkouts: () => [],
    disabled: false,
  }
);

const emits = defineEmits<{
  toggleWorkout: [workout: WorkoutListItem];
  removeWorkout: [workoutId: number];
  moveWorkoutUp: [index: number];
  moveWorkoutDown: [index: number];
}>();

const isSelectModalOpen = ref(false);

const selectedWorkoutIds = computed(() =>
  props.assignedWorkouts.map((workout) => workout.id)
);

function openSelectionModal() {
  if (props.disabled) return;
  isSelectModalOpen.value = true;
}

function handleToggleWorkout(workout: WorkoutListItem) {
  if (props.disabled) return;
  emits('toggleWorkout', workout);
}

function handleRemoveWorkout(workoutId: number) {
  if (props.disabled) return;
  emits('removeWorkout', workoutId);
}

function handleMoveWorkoutUp(index: number) {
  if (props.disabled) return;
  emits('moveWorkoutUp', index);
}

function handleMoveWorkoutDown(index: number) {
  if (props.disabled) return;
  emits('moveWorkoutDown', index);
}
</script>

<template>
  <section class="glass-surface rounded-[28px] px-4 py-5 sm:p-6 flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-lg font-semibold tracking-tight text-text-primary tabular-nums">
        Treinos vinculados ({{ assignedWorkouts.length }})
      </h2>

      <ActionButton
        testId="toggle-assign-workouts-button"
        :disabled="disabled"
        @click="openSelectionModal"
      >
        + Vincular treino
      </ActionButton>
    </div>

    <EmptyState
      v-if="assignedWorkouts.length === 0"
      variant="compact"
      title="Nenhum treino vinculado a este aluno."
      testId="student-workouts-empty"
    />

    <StudentAssignedWorkoutsList
      v-else
      :workouts="assignedWorkouts"
      :disabled="disabled"
      @remove="handleRemoveWorkout"
      @move-up="handleMoveWorkoutUp"
      @move-down="handleMoveWorkoutDown"
    />

    <StudentSelectWorkoutsModal
      v-model="isSelectModalOpen"
      :availableWorkouts="availableWorkouts"
      :selectedWorkoutIds="selectedWorkoutIds"
      :disabled="disabled"
      @toggle-workout="handleToggleWorkout"
    />
  </section>
</template>
