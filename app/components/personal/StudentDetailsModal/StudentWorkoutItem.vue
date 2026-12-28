<script lang="ts" setup>
import { computed } from 'vue';
import type { PersonalStudentWorkoutItem } from '~/types/student';

const props = defineProps<{
  workout: PersonalStudentWorkoutItem;
  isDeleting?: boolean;
}>();

const emits = defineEmits<{
  delete: [workout: PersonalStudentWorkoutItem];
}>();

const formattedAssignedDate = computed(() => {
  if (!props.workout.assignedAt) return '';
  const date = new Date(props.workout.assignedAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
});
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
        v-if="formattedAssignedDate"
        class="text-text-secondary text-xs font-medium shrink-0"
      >
        Atribuído em {{ formattedAssignedDate }}
      </span>
    </div>

    <DeleteButton
      testId="delete-workout-button"
      ariaLabel="Desvincular treino"
      :useConfirm="false"
      :disabled="isDeleting"
      @click="emits('delete', workout)"
    />
  </div>
</template>
