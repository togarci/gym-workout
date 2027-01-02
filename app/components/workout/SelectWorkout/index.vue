<script lang="ts" setup>
import { computed } from 'vue';

const props = defineProps<{
  workoutName: string;
  workoutDuration?: number;
  monthsTrained?: number;
  isCurrent?: boolean;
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
    data-testId="select-workout-card"
    class="rounded-[20px] relative min-h-32 flex justify-start flex-col gap-3.5 p-4 sm:p-5 glass-card-interactive"
    :class="{
      'bg-secondary/8 border border-secondary/40 opacity-85': isDone,
      'bg-primary/10 border-2 border-primary shadow-[var(--glass-primary-glow)]':
        isCurrent && !isDone,
      'border border-border hover:border-primary/50': !isCurrent && !isDone,
    }"
  >
    <span
      v-if="isCurrent"
      data-testId="label-current-workout"
      class="inline-flex items-center w-fit px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-primary/15 text-primary border border-primary/35"
    >
      Treino de Hoje
    </span>

    <div class="flex items-start gap-3">
      <div
        class="flex items-center justify-center size-10 rounded-2xl glass-pill shrink-0"
      >
        <FitSVG :className="isDone ? 'size-5 fill-secondary' : 'size-5 fill-primary'" />
      </div>
      <h2
        class="text-xl sm:text-2xl text-wrap font-semibold tracking-tight line-clamp-2 pt-0.5"
        :class="isDone ? 'text-text-secondary' : 'text-text-primary'"
      >
        {{ workoutName }}
      </h2>
    </div>

    <span
      v-if="workoutDuration"
      class="text-text-secondary text-sm font-medium tabular-nums"
    >
      Duração: {{ workoutDuration }}
    </span>

    <div
      v-if="monthsTrainedLabel || isDone"
      class="flex items-center w-full mt-auto pt-2 border-t border-border/60"
      :class="monthsTrainedLabel ? 'justify-between' : 'justify-end'"
    >
      <span
        v-if="monthsTrainedLabel"
        data-testId="label-months-trained"
        class="text-xs font-medium text-text-secondary"
      >
        {{ monthsTrainedLabel }}
      </span>

      <div
        v-if="isDone"
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary/15 border border-secondary/35 text-secondary font-semibold text-xs"
      >
        Concluído
        <CheckboxSVG className="size-3.5 text-secondary" />
      </div>
    </div>
  </NuxtLink>
</template>
