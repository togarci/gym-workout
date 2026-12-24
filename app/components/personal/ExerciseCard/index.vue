<script lang="ts" setup>
import { computed } from 'vue';
import type { Exercise } from '~/services/exercise';

const props = defineProps<{
  exercise: Exercise;
}>();

const emits = defineEmits<{
  (e: 'select', exercise: Exercise): void;
}>();

const workoutsCount = computed(() => props.exercise._count?.workouts ?? 0);

const subtitle = computed(() => props.exercise.muscleGroup?.trim() || 'Sem grupo muscular');

const footerMetric = computed(() => {
  if (props.exercise._count === undefined) return undefined;
  return workoutsCount.value === 1
    ? 'Usado em: 1 treino'
    : `Usado em: ${workoutsCount.value} treinos`;
});
</script>

<template>
  <EntityCard
    :title="exercise.name"
    :subtitle="subtitle"
    :footerMetric="footerMetric"
    actionLabel="Editar exercício →"
    testId="exercise-card"
    titleTestId="exercise-name"
    subtitleTestId="exercise-muscle-group"
    footerMetricTestId="exercise-workouts-count"
    @select="emits('select', exercise)"
  >
    <template #icon>
      <ExerciseSVG className="size-6 fill-primary" />
    </template>
  </EntityCard>
</template>
