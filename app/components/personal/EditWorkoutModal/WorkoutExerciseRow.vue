<script lang="ts" setup>
import type { SelectOption } from '~/components/share/Select/index.vue';

export interface EditableWorkoutExercise {
  key: string;
  exerciseId: number | null;
  sets: string;
  reps: string;
  restTime: string;
  observation: string;
  tags: string[];
}

export interface ExerciseRowErrors {
  exerciseId?: string;
  sets?: string;
  reps?: string;
  restTime?: string;
}

defineProps<{
  index: number;
  total: number;
  exerciseOptions: SelectOption[];
  errors?: ExerciseRowErrors;
}>();

const emits = defineEmits<{
  (e: 'remove'): void;
  (e: 'moveUp'): void;
  (e: 'moveDown'): void;
}>();

const item = defineModel<EditableWorkoutExercise>({ required: true });
</script>

<template>
  <div
    data-testId="workout-exercise-row"
    class="rounded-2xl bg-background border border-border p-4 flex flex-col gap-3"
  >
    <div class="flex items-center justify-between gap-2">
      <div class="size-7 rounded-xl bg-surface-elevated border border-border flex items-center justify-center">
        <span class="text-lg font-bold text-primary">
          {{ index + 1 }}
        </span>
      </div>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Mover exercício para cima"
          data-testId="move-exercise-up-button"
          :disabled="index === 0"
          class="px-2 py-1 rounded-xl bg-surface border border-border text-sm font-bold text-primary hover:text-text-primary hover:border-primary/50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          @click="emits('moveUp')"
        >
          ↑
        </button>
        <button
          type="button"
          aria-label="Mover exercício para baixo"
          data-testId="move-exercise-down-button"
          :disabled="index === total - 1"
          class="px-2 py-1 rounded-xl bg-surface border border-border text-sm font-bold text-primary hover:text-text-primary hover:border-primary/50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          @click="emits('moveDown')"
        >
          ↓
        </button>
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
</template>
