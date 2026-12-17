<script lang="ts" setup>
import { computed } from 'vue';
import type { WorkoutListItem } from '~/services/workout';

const props = defineProps<{
  workout: WorkoutListItem;
}>();

const emits = defineEmits<{
  (e: 'select', workout: WorkoutListItem): void;
}>();

const exercisesCount = computed(() => props.workout._count?.exercises ?? 0);
const studentsCount = computed(() => props.workout._count?.globals ?? 0);

const subtitle = computed(() => {
  if (props.workout._count === undefined) return undefined;
  return studentsCount.value === 1 ? '1 aluno vinculado' : `${studentsCount.value} alunos vinculados`;
});

const footerMetric = computed(() => {
  if (props.workout._count === undefined) return undefined;
  return `Exercícios: ${exercisesCount.value}`;
});
</script>

<template>
  <EntityCard
    :title="workout.name"
    :subtitle="subtitle"
    :footerMetric="footerMetric"
    actionLabel="Editar treino →"
    testId="workout-card"
    titleTestId="workout-name"
    subtitleTestId="workout-students-count"
    footerMetricTestId="workout-exercises-count"
    @select="emits('select', workout)"
  >
    <template #icon>
      <FitSVG className="size-6 fill-primary" />
    </template>

    <p
      v-if="workout.description"
      data-testId="workout-description"
      class="text-text-secondary text-sm line-clamp-2"
    >
      {{ workout.description }}
    </p>
    <span
      v-else
      data-testId="workout-description-empty"
      class="text-text-secondary text-sm italic"
    >
      Sem descrição cadastrada
    </span>
  </EntityCard>
</template>
