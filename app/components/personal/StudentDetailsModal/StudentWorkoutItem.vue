<script lang="ts" setup>
import type { PersonalStudentWorkoutItem } from '~/states/mockPersonalStudents';

defineProps<{
  workout: PersonalStudentWorkoutItem;
  isDeleting?: boolean;
}>();

const emits = defineEmits<{
  (e: 'delete', workout: PersonalStudentWorkoutItem): void;
}>();

function formatAssignedDate(dateStr?: string) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR');
}
</script>

<template>
  <div
    data-testId="modal-workout-item"
    class="p-4 rounded-xl border border-border bg-background flex items-center justify-between gap-3"
  >
    <div class="flex flex-col gap-2 min-w-0">
      <div class="flex items-center gap-3 min-w-0">
        <div class="flex items-center justify-center size-9 rounded-xl bg-surface-elevated shrink-0">
          <ExerciseSVG className="size-5 fill-primary" />
        </div>
        <div class="flex flex-col gap-1 min-w-0">
          <h4 class="text-text-primary font-semibold text-base truncate">
            {{ workout.name }}
          </h4>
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
        class="text-text-secondary text-xs font-medium shrink-0"
      >
        Atribuído em {{ formatAssignedDate(workout.assignedAt) }}
      </span>
    </div>

    <Button
      variant="danger"
      size="sm"
      data-testId="delete-workout-button"
      aria-label="Desvincular treino"
      class="shrink-0 cursor-pointer flex items-center gap-1.5 text-xs"
      :disabled="isDeleting"
      @click="emits('delete', workout)"
    >
      <TrashSVG className="size-4 fill-current" />
    </Button>
  </div>
</template>
