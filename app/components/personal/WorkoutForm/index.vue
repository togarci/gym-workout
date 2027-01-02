<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';
import type { Exercise } from '~/services/exercise';
import type {
  CreateWorkoutPayload,
  UpdateWorkoutPayload,
  WorkoutDetail,
} from '~/services/workout';
import type { SelectOption } from '~/components/share/Select/index.vue';
import {
  hasWorkoutFormErrors,
  validateWorkoutForm,
  type WorkoutFormValues,
} from './schema';

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'edit';
    initialWorkout?: WorkoutDetail | null;
    availableExercises?: Exercise[];
    isSaving?: boolean;
    isDeleting?: boolean;
  }>(),
  {
    initialWorkout: null,
    availableExercises: () => [],
    isSaving: false,
    isDeleting: false,
  }
);

const emits = defineEmits<{
  (e: 'submit', payload: CreateWorkoutPayload & UpdateWorkoutPayload): void;
  (e: 'cancel'): void;
}>();

const hasSubmitted = ref(false);
let exerciseKeyCounter = 0;

const form = reactive<WorkoutFormValues>({
  name: '',
  description: '',
  exercises: [],
});

const isEditMode = computed(() => props.mode === 'edit');

const submitButtonLabel = computed(() => {
  if (isEditMode.value) {
    return props.isSaving ? 'Salvando...' : 'Salvar alterações';
  }
  return props.isSaving ? 'Cadastrando...' : 'Cadastrar';
});

const exerciseOptions = computed<SelectOption[]>(() =>
  props.availableExercises.map((exercise) => ({
    value: exercise.id,
    label: exercise.muscleGroup ? `${exercise.name} (${exercise.muscleGroup})` : exercise.name,
  }))
);

const validationErrors = computed(() => validateWorkoutForm(form));
const hasValidationErrors = computed(() => hasWorkoutFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => {
  return props.isSaving || props.isDeleting || hasValidationErrors.value;
});

function createNextKey() {
  exerciseKeyCounter += 1;
  return `exercise-row-${exerciseKeyCounter}`;
}

function hydrateForm(detail: WorkoutDetail | null | undefined) {
  hasSubmitted.value = false;

  if (!detail) {
    form.name = '';
    form.description = '';
    form.exercises = [];
    return;
  }

  form.name = detail.name || '';
  form.description = detail.description || '';
  form.exercises = (detail.exercises || []).map((item) => ({
    key: createNextKey(),
    exerciseId: item.exerciseId,
    sets: String(item.sets ?? 3),
    reps: item.reps ?? '10',
    restTime: item.restTime !== null && item.restTime !== undefined ? String(item.restTime) : '',
    observation: item.observation || '',
    tags: item.tags || [],
    initialExpanded: false,
    fallbackName: item.exercise?.name,
  }));
}

watch(
  () => props.initialWorkout,
  (detail) => {
    hydrateForm(detail);
  },
  { immediate: true }
);

function addExerciseRow() {
  form.exercises = [
    {
      key: createNextKey(),
      exerciseId: null,
      sets: '3',
      reps: '10',
      restTime: '60',
      observation: '',
      tags: [],
      initialExpanded: true,
    },
    ...form.exercises,
  ];
}

function removeExerciseRow(index: number) {
  form.exercises.splice(index, 1);
}

function moveExerciseRow(index: number, direction: -1 | 1) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= form.exercises.length) return;

  const current = form.exercises[index];
  const target = form.exercises[targetIndex];
  if (!current || !target) return;

  form.exercises[index] = target;
  form.exercises[targetIndex] = current;
}

function submit() {
  hasSubmitted.value = true;
  if (isSubmitDisabled.value) return;

  const trimmedName = form.name.trim();
  const trimmedDescription = form.description.trim();

  emits('submit', {
    name: trimmedName,
    description: trimmedDescription || null,
    exercises: form.exercises.map((item, index) => ({
      exerciseId: Number(item.exerciseId),
      sets: Number(item.sets),
      reps: item.reps.trim(),
      restTime: item.restTime.trim() === '' ? null : Number(item.restTime),
      order: index,
      observation: item.observation.trim() || null,
      tags: item.tags,
    })),
  });
}
</script>

<template>
  <form
    data-testId="workout-form"
    class="flex w-full flex-col gap-6"
    novalidate
    @submit.prevent="submit"
  >
    <section class="glass-surface rounded-[28px] px-4 py-5 sm:p-6 flex flex-col gap-4">
      <h2 class="text-lg font-semibold tracking-tight text-text-primary">Informações do Treino</h2>

      <Input
        v-model="form.name"
        type="text"
        name="workout-name"
        label="Nome do treino"
        placeholder="Ex: Treino A - Peito e Tríceps"
        :error="hasSubmitted || form.name.length > 0 ? validationErrors.name : undefined"
      />

      <Input
        v-model="form.description"
        type="text"
        name="workout-description"
        label="Descrição"
        placeholder="Objetivo ou observação geral do treino (opcional)"
        :error="validationErrors.description"
      />
    </section>

    <section class="glass-surface rounded-[28px] px-4 py-5 sm:p-6 flex flex-col gap-4">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-lg font-semibold tracking-tight text-text-primary tabular-nums">
          Exercícios ({{ form.exercises.length }})
        </h2>

        <ActionButton
          testId="add-exercise-row-button"
          @click="addExerciseRow"
        >
          + Adicionar exercício
        </ActionButton>
      </div>

      <EmptyState
        v-if="form.exercises.length === 0"
        variant="compact"
        title="Nenhum exercício adicionado a este treino."
        testId="workout-exercises-empty"
      />

      <div
        v-else
        class="flex flex-col gap-3"
      >
        <WorkoutExerciseRow
          v-for="(exerciseItem, index) in form.exercises"
          :key="exerciseItem.key"
          v-model="form.exercises[index]!"
          :index="index"
          :total="form.exercises.length"
          :exerciseOptions="exerciseOptions"
          :defaultExpanded="exerciseItem.initialExpanded"
          :errors="hasSubmitted ? validationErrors.exercises[index] : undefined"
          @remove="removeExerciseRow(index)"
          @move-up="moveExerciseRow(index, -1)"
          @move-down="moveExerciseRow(index, 1)"
        />
      </div>
    </section>

    <div class="flex flex-col-reverse sm:flex-row sm:justify-end w-full gap-3">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        data-testId="cancel-workout-form-button"
        :disabled="isSaving || isDeleting"
        @click="emits('cancel')"
      >
        Cancelar
      </Button>
      <Button
        type="submit"
        size="sm"
        data-testId="submit-workout-form-button"
        :disabled="isSubmitDisabled"
      >
        {{ submitButtonLabel }}
      </Button>
    </div>
  </form>
</template>
