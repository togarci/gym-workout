<script lang="ts" setup>
import { computed } from 'vue';
import type { StudentWorkoutExercise } from '~/services/workout';

const props = defineProps<{
  exercise: StudentWorkoutExercise;
}>();

const emits = defineEmits<{
  openObs: [exercise: StudentWorkoutExercise];
  openWeight: [exercise: StudentWorkoutExercise];
}>();

const isChecked = defineModel<boolean>({ default: false });

const uniqueTags = computed(() => Array.from(new Set(props.exercise.tags ?? [])));

function toggleCheck() {
  isChecked.value = !isChecked.value;
}
</script>

<template>
  <div class="w-full">
    <div
      role="checkbox"
      tabindex="0"
      :aria-checked="isChecked"
      data-testId="item-container"
      class="flex flex-col px-3.5 py-3.5 sm:px-5 sm:py-4 rounded-[20px] gap-3 cursor-pointer glass-card-interactive focus-visible:border-primary"
      :class="
        isChecked
          ? 'border-border bg-[var(--glass-bg-well)] opacity-75'
          : 'border-secondary/45 hover:border-secondary/80'
      "
      @click="toggleCheck"
      @keydown.enter.prevent="toggleCheck"
      @keydown.space.prevent="toggleCheck"
    >
      <div class="flex items-center justify-between gap-3 w-full">
        <span
          data-testId="item-name"
          class="line-clamp-1 font-semibold tracking-tight text-lg transition-colors"
          :class="isChecked ? 'text-text-secondary line-through' : 'text-text-primary'"
        >
          {{ props.exercise.name }}
        </span>

        <Checkbox :modelValue="isChecked" />
      </div>

      <div class="flex items-center text-sm gap-2 flex-wrap tabular-nums">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-pill text-text-secondary">
          <span
            data-testId="item-serie"
            class="font-medium"
            >Série:</span
          >
          <span class="text-text-primary font-semibold">{{ props.exercise.sets }}</span>
        </div>

        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-pill text-text-secondary">
          <span
            data-testId="item-rep"
            class="font-medium"
            >Rep:</span
          >
          <span class="text-text-primary font-semibold">{{ props.exercise.reps }}</span>
        </div>

        <div
          v-if="props.exercise.restTime"
          data-testId="item-rest-time"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-pill text-text-secondary"
        >
          <span class="font-medium">Descanso:</span>
          <span class="text-text-primary font-semibold">{{ props.exercise.restTime }}s</span>
        </div>
      </div>

      <div
        v-if="uniqueTags.length > 0"
        data-testId="item-tags"
        class="flex items-center gap-1.5 flex-wrap"
      >
        <span
          v-for="tag in uniqueTags"
          :key="tag"
          class="text-xs font-medium px-2.5 py-1 rounded-full glass-pill text-text-secondary"
        >
          {{ tag }}
        </span>
      </div>

      <div class="flex items-center gap-2 flex-wrap pt-0.5">
        <WorkoutItemButton
          v-if="props.exercise.obs"
          data-testId="obs-btn"
          label="Obs"
          @click.stop="emits('openObs', props.exercise)"
          @keydown.stop
        >
          <InfoSVG />
        </WorkoutItemButton>

        <WorkoutItemButton
          data-testId="weight-btn"
          :label="props.exercise.weight ? `${props.exercise.weight} kg` : 'Peso'"
          @click.stop="emits('openWeight', props.exercise)"
          @keydown.stop
        >
          <FitSVG className="fill-primary size-4" />
        </WorkoutItemButton>
      </div>
    </div>
  </div>
</template>
