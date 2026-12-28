<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import type { SelectOption } from '~/components/share/Select/index.vue';

export interface EditableWorkoutExercise {
  key: string;
  exerciseId: number | null;
  sets: string;
  reps: string;
  restTime: string;
  observation: string;
  tags: string[];
  initialExpanded?: boolean;
  fallbackName?: string;
}

export interface ExerciseRowErrors {
  exerciseId?: string;
  sets?: string;
  reps?: string;
  restTime?: string;
}

const props = withDefaults(
  defineProps<{
    index: number;
    total: number;
    exerciseOptions: SelectOption[];
    errors?: ExerciseRowErrors;
    defaultExpanded?: boolean;
  }>(),
  {
    defaultExpanded: true,
  }
);

const emits = defineEmits<{
  (e: 'remove'): void;
  (e: 'moveUp'): void;
  (e: 'moveDown'): void;
}>();

const item = defineModel<EditableWorkoutExercise>({ required: true });

const isExpanded = ref(props.defaultExpanded);

const selectedExerciseName = computed(() => {
  const option = props.exerciseOptions.find((opt) => opt.value === item.value.exerciseId);
  return option?.label || item.value.fallbackName || 'Novo exercício';
});

watch(
  () => props.errors,
  (errors) => {
    if (errors && Object.values(errors).some(Boolean)) {
      isExpanded.value = true;
    }
  },
  { deep: true }
);
</script>

<template>
  <div
    data-testId="workout-exercise-row"
    class="rounded-2xl bg-background border border-border p-4 flex flex-col gap-3"
  >
    <div class="flex items-center justify-between gap-2">
      <button
        type="button"
        data-testId="toggle-exercise-expand"
        :aria-expanded="isExpanded"
        class="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
        @click="isExpanded = !isExpanded"
      >
        <div
          class="size-7 shrink-0 rounded-xl bg-surface-elevated border border-border flex items-center justify-center"
        >
          <span class="text-lg font-bold text-primary">
            {{ index + 1 }}
          </span>
        </div>

        <div
          class="shrink-0 flex items-center justify-center transition-transform duration-200"
          :class="{ 'rotate-180': isExpanded }"
        >
          <ChevronDownSVG className="size-5 fill-text-secondary" />
        </div>

        <span
          data-testId="workout-exercise-title"
          class="text-sm sm:text-base font-medium text-text-primary truncate group-hover:text-primary transition-colors"
        >
          {{ selectedExerciseName }}
        </span>
      </button>

      <div class="flex items-center gap-1.5 shrink-0">
        <ReorderButtons
          :canMoveUp="index > 0"
          :canMoveDown="index < total - 1"
          upAriaLabel="Mover exercício para cima"
          downAriaLabel="Mover exercício para baixo"
          upTestId="move-exercise-up-button"
          downTestId="move-exercise-down-button"
          @moveUp="emits('moveUp')"
          @moveDown="emits('moveDown')"
        />
        <button
          type="button"
          aria-label="Remover exercício"
          data-testId="remove-exercise-button"
          class="p-1.5 rounded-xl bg-surface border border-border hover:border-error/60 transition-colors cursor-pointer"
          @click="emits('remove')"
        >
          <TrashSVG className="size-4 fill-error" />
        </button>
      </div>
    </div>

    <div
      v-if="isExpanded"
      data-testId="workout-exercise-content"
      class="flex flex-col gap-3 pt-1"
    >
      <Select
        v-model="item.exerciseId"
        :name="`workout-exercise-${index}`"
        label="Exercício"
        placeholder="Selecione um exercício"
        searchable
        search-placeholder="Buscar exercício ou grupo muscular..."
        :options="exerciseOptions"
        :error="errors?.exerciseId"
      />

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          v-model="item.sets"
          type="number"
          :name="`workout-exercise-sets-${index}`"
          label="Séries"
          placeholder="Ex: 3"
          :error="errors?.sets"
        />
        <Input
          v-model="item.reps"
          type="text"
          :name="`workout-exercise-reps-${index}`"
          label="Repetições"
          placeholder="Ex: 8-12"
          :error="errors?.reps"
        />
        <Input
          v-model="item.restTime"
          type="number"
          :name="`workout-exercise-rest-${index}`"
          label="Descanso (s)"
          placeholder="Ex: 60"
          :error="errors?.restTime"
        />
      </div>

      <Input
        v-model="item.observation"
        type="text"
        :name="`workout-exercise-obs-${index}`"
        label="Observação"
        placeholder="Ex: Drop-set na última série (opcional)"
      />
    </div>
  </div>
</template>
