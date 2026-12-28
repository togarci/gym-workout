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
      class="flex flex-col px-5 py-4 rounded-2xl gap-2.5 cursor-pointer border transition-colors focus-visible:border-primary"
      :class="isChecked ? 'border-border bg-surface' : 'border-secondary/60 bg-background'"
      @click="toggleCheck"
      @keydown.enter.prevent="toggleCheck"
      @keydown.space.prevent="toggleCheck"
    >
      <div class="flex items-center justify-between gap-3 w-full">
        <span
          data-testId="item-name"
          class="line-clamp-1 font-semibold text-lg text-text-primary"
        >
          {{ props.exercise.name }}
        </span>

        <Checkbox :modelValue="isChecked" />
      </div>

      <div class="flex items-center text-base gap-3 flex-wrap">
        <div class="flex items-center gap-1 text-text-secondary">
          <span
            data-testId="item-serie"
            class="font-semibold"
            >Série:</span
          >
          <span class="text-text-primary">{{ props.exercise.sets }}</span>
        </div>

        <div class="flex items-center gap-1 text-text-secondary">
          <span
            data-testId="item-rep"
            class="font-semibold"
            >Rep:</span
          >
          <span class="text-text-primary">{{ props.exercise.reps }}</span>
        </div>

        <div
          v-if="props.exercise.restTime"
          data-testId="item-rest-time"
          class="flex items-center gap-1 text-text-secondary"
        >
          <span class="font-semibold">Descanso:</span>
          <span class="text-text-primary">{{ props.exercise.restTime }}s</span>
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
          class="text-xs font-semibold px-2.5 py-1 rounded-full bg-surface-elevated text-text-secondary border border-border"
        >
          {{ tag }}
        </span>
      </div>

      <div class="flex items-center gap-2.5 flex-wrap">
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
