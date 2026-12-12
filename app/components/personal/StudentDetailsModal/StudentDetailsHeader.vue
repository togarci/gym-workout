<script lang="ts" setup>
import type { PersonalStudentMock } from '~/states/mockPersonalStudents';

defineProps<{
  student: PersonalStudentMock;
}>();
</script>

<template>
  <div class="flex items-center gap-4 min-w-0">
    <div class="flex items-center justify-center size-12 rounded-xl bg-surface-elevated shrink-0">
      <FitSVG className="size-6 fill-primary" />
    </div>
    <div class="flex flex-col gap-1 min-w-0">
      <h2
        data-testId="modal-student-name"
        class="text-xl font-semibold text-text-primary truncate"
      >
        {{ student.name }}
      </h2>
      <span
        data-testId="modal-student-username"
        class="text-text-secondary text-sm truncate"
      >
        @{{ student.userName }}
      </span>
      <span
        data-testId="modal-student-email"
        class="text-text-secondary text-sm truncate"
      >
        {{ student.email }}
      </span>
    </div>
  </div>
</template>
