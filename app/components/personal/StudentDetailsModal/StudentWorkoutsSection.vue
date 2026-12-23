<script lang="ts" setup>
import type { PersonalStudentWorkoutItem } from '~/states/mockPersonalStudents';

defineProps<{
  workouts?: PersonalStudentWorkoutItem[];
  deletingWorkoutId: number | null;
}>();

const emits = defineEmits<{
  (e: 'deleteWorkout', workout: PersonalStudentWorkoutItem): void;
}>();

function getWorkoutRelationId(workout: PersonalStudentWorkoutItem) {
  return workout.workoutUserId ?? workout.id;
}
</script>

<template>
  <div class="pt-4 border-t border-border flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <h3 class="text-base font-semibold text-text-primary">
        Treinos atribuídos ({{ workouts?.length ?? 0 }})
      </h3>
    </div>

    <div
      v-if="workouts && workouts.length > 0"
      data-testId="modal-student-workouts-list"
      class="flex flex-col gap-3 max-h-72 overflow-y-auto"
    >
      <StudentWorkoutItem
        v-for="workout in workouts"
        :key="getWorkoutRelationId(workout)"
        :workout="workout"
        :isDeleting="deletingWorkoutId === getWorkoutRelationId(workout)"
        @delete="emits('deleteWorkout', $event)"
      />
    </div>

    <EmptyState
      v-else
      variant="compact"
      title="Nenhum treino atribuído a este aluno."
      testId="modal-student-workouts-empty"
    />
  </div>
</template>
