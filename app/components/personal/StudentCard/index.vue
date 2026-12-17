<script lang="ts" setup>
import type { PersonalStudentMock } from '~/states/mockPersonalStudents';

defineProps<{
  student: PersonalStudentMock;
}>();

const emits = defineEmits<{
  (e: 'select', student: PersonalStudentMock): void;
}>();
</script>

<template>
  <EntityCard
    :title="student.name"
    :subtitle="`@${student.userName}`"
    :footerMetric="`Treinos: ${student.workoutsCount}`"
    actionLabel="Ver perfil →"
    testId="student-card"
    titleTestId="student-name"
    subtitleTestId="student-username"
    footerMetricTestId="student-workouts-count"
    @select="emits('select', student)"
  >
    <template #icon>
      <FitSVG className="size-6 fill-primary" />
    </template>

    <span class="text-text-secondary text-sm truncate">{{ student.email }}</span>
    <span
      v-if="student.lastWorkout"
      data-testId="student-last-workout"
      class="text-text-primary text-sm font-medium truncate"
    >
      Último treino: {{ student.lastWorkout }}
    </span>
    <span
      v-else
      class="text-text-secondary text-sm italic"
    >
      Nenhum treino atribuído
    </span>
  </EntityCard>
</template>
