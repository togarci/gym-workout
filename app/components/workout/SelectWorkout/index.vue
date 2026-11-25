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
    class="rounded-2xl relative shadow-custom min-h-32 flex justify-start flex-col gap-4 p-5"
    :class="{
      'bg-secondary': isDone,
      'bg-white border-secondary border': isCurrent,
      'bg-white border-primary border': !isCurrent && !isDone,
    }"
  >
    <span
      v-if="isCurrent"
      dataTestId="labelCurrentWorkout"
      class="text-xl font-semibold text-secondary"
      >Treino de Hoje</span
    >

    <div class="flex gap-2">
      <div class="flex items-center w-6 h-8">
        <FitSVG />
      </div>
      <h1
        class="text-2xl text-wrap font-semibold line-clamp-2"
        :class="{ 'text-white': isDone, 'text-secondary': isCurrent, 'text-primary': !isCurrent || !isDone }"
      >
        {{ workoutName }}
      </h1>
    </div>
    <span
      v-if="workoutDuration"
      class="text-gray-500 font-medium"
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
        class="text-sm font-medium"
        :class="isDone ? 'text-white/80' : 'text-gray-500'"
      >
        {{ monthsTrainedLabel }}
      </span>

      <div
        v-if="isDone"
        class="text-primary font-bold text-sm flex items-center gap-2"
      >
        Concluido
        <CheckboxSVG className="size-4 fill-primary" />
      </div>
    </div>
  </NuxtLink>
</template>
