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
  <div class="pt-4 border-t border-gray-600 flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <h3 class="text-base font-semibold text-secondary">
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

    <div
      v-else
      data-testId="modal-student-workouts-empty"
      class="p-6 rounded-xl border border-gray-600 flex items-center justify-center text-center"
    >
      <span class="text-gray-700 text-sm italic"> Nenhum treino atribuído a este aluno. </span>
    </div>
  </div>
</template>
