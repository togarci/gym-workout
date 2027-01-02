<script lang="ts" setup>
import type { PersonalStudentWorkoutItem } from '~/types/student';

const props = withDefaults(
  defineProps<{
    workouts?: PersonalStudentWorkoutItem[];
    disabled?: boolean;
  }>(),
  {
    workouts: () => [],
    disabled: false,
  }
);

const emits = defineEmits<{
  remove: [workoutId: number];
  moveUp: [index: number];
  moveDown: [index: number];
}>();

function formatAssignedDate(assignedAt?: string): string {
  if (!assignedAt) return '';
  const date = new Date(assignedAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function handleRemove(workoutId: number) {
  if (props.disabled) return;
  emits('remove', workoutId);
}

function handleMoveUp(index: number) {
  if (props.disabled) return;
  emits('moveUp', index);
}

function handleMoveDown(index: number) {
  if (props.disabled) return;
  emits('moveDown', index);
}
</script>

<template>
  <div
    data-testId="student-assigned-workouts-list"
    class="flex flex-col gap-3"
  >
    <div
      v-for="(workout, index) in workouts"
      :key="workout.id"
      data-testId="student-assigned-workout-item"
      class="p-3.5 sm:p-4 rounded-[20px] glass-card flex items-center justify-between gap-3"
    >
      <div class="flex flex-col gap-1.5 min-w-0">
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="size-7 shrink-0 rounded-full glass-pill flex items-center justify-center"
          >
            <span class="text-xs font-bold tabular-nums text-primary">
              {{ index + 1 }}
            </span>
          </div>

          <div
            class="flex items-center justify-center size-9 rounded-2xl glass-pill shrink-0"
          >
            <ExerciseSVG className="size-4 fill-primary" />
          </div>

          <div class="flex flex-col gap-0.5 min-w-0">
            <h3 class="text-text-primary font-semibold text-base truncate">
              {{ workout.name }}
            </h3>
            <span
              v-if="workout.description"
              class="text-text-secondary text-xs truncate"
            >
              {{ workout.description }}
            </span>
          </div>
        </div>

        <span
          v-if="formatAssignedDate(workout.assignedAt)"
          class="text-text-secondary text-xs font-medium shrink-0 tabular-nums"
        >
          Atribuído em {{ formatAssignedDate(workout.assignedAt) }}
        </span>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <ReorderButtons
          :canMoveUp="!disabled && index > 0"
          :canMoveDown="!disabled && index < workouts.length - 1"
          upAriaLabel="Mover treino para cima"
          downAriaLabel="Mover treino para baixo"
          upTestId="move-student-workout-up-button"
          downTestId="move-student-workout-down-button"
          @move-up="handleMoveUp(index)"
          @move-down="handleMoveDown(index)"
        />

        <button
          type="button"
          aria-label="Desvincular treino"
          data-testId="remove-student-workout-button"
          class="size-8 rounded-full glass-pill hover:border-error/60 hover:bg-error/15 flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="disabled"
          @click="handleRemove(workout.id)"
        >
          <TrashSVG className="size-4 fill-error" />
        </button>
      </div>
    </div>
  </div>
</template>
