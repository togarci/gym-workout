<script lang="ts" setup>
import { computed } from 'vue';

const props = defineProps<{
  workoutName: string;
  workoutDuration?: number;
  monthsTrained?: number;
  isCurrent?: boolean;
  isDisabled?: boolean;
  isDone?: boolean;
  link: string;
}>();

const monthsTrainedLabel = computed(() => {
  if (!props.monthsTrained || props.monthsTrained <= 0) return '';
  return `Treinado há ${props.monthsTrained} ${props.monthsTrained === 1 ? 'mês' : 'meses'}`;
});
</script>

<template>
  <NuxtLink
    :href="link"
    class="rounded-2xl relative shadow-custom min-h-32 flex justify-start flex-col gap-4 p-5 transition-colors"
    :class="{
      'bg-surface/60 border border-secondary/40': isDone,
      'bg-surface border-2 border-primary': isCurrent && !isDone,
      'bg-surface border border-border hover:border-primary/50': !isCurrent && !isDone,
    }"
  >
    <span
      v-if="isCurrent"
      dataTestId="labelCurrentWorkout"
      class="text-xl font-semibold text-primary"
      >Treino de Hoje</span
    >

    <div class="flex gap-2">
      <div class="flex items-center w-6 h-8">
        <FitSVG :className="isDone ? 'size-6 fill-secondary' : 'size-6 fill-primary'" />
      </div>
      <h1
        class="text-2xl text-wrap font-semibold line-clamp-2"
        :class="isDone ? 'text-text-secondary' : 'text-text-primary'"
      >
        {{ workoutName }}
      </h1>
    </div>
    <span
      v-if="workoutDuration"
      class="text-text-secondary font-medium"
      >Duração: {{ workoutDuration }}</span
    >

    <div
      v-if="monthsTrainedLabel || isDone"
      class="flex items-center w-full mt-auto"
      :class="monthsTrainedLabel ? 'justify-between' : 'justify-end'"
    >
      <span
        v-if="monthsTrainedLabel"
        dataTestId="labelMonthsTrained"
        class="text-sm font-medium text-text-secondary"
      >
        {{ monthsTrainedLabel }}
      </span>

      <div
        v-if="isDone"
        class="text-secondary font-bold text-sm flex items-center gap-2"
      >
        Concluido
        <CheckboxSVG className="size-4 text-secondary" />
      </div>
    </div>
  </NuxtLink>
</template>
