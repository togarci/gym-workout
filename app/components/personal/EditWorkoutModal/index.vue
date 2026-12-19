<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';
import { ValidationError } from 'yup';
import { useEditWorkout } from '~/composables/useEditWorkout';
import type { WorkoutListItem } from '~/services/workout';
import type { SelectOption } from '~/components/share/Select/index.vue';
import editWorkoutFormSchema from './schema';
import type { EditableWorkoutExercise, ExerciseRowErrors } from './WorkoutExerciseRow.vue';

const props = defineProps<{
  workout?: WorkoutListItem | null;
}>();

const emits = defineEmits<{
  (e: 'created', workout: WorkoutListItem): void;
  (e: 'updated', workout: WorkoutListItem): void;
}>();

const isOpen = defineModel<boolean>({ default: false });

const hasSubmitted = ref(false);
const isEditMode = computed(() => Boolean(props.workout));

const modalTitle = computed(() => (isEditMode.value ? 'Editar Treino' : 'Novo Treino'));
const submitButtonLabel = computed(() => {
  if (isEditMode.value) {
    return isSaving.value ? 'Salvando...' : 'Salvar alterações';
  }
  return isSaving.value ? 'Cadastrando...' : 'Cadastrar';
});

const {
  isLoading,
  isSaving,
  loadError,
  availableExercises,
  resetLoadError,
  loadExercises,
  loadWorkoutData,
  createWorkout,
  saveWorkout,
} = useEditWorkout();

let exerciseKeyCounter = 0;

const form = reactive<{
  name: string;
  description: string;
  exercises: EditableWorkoutExercise[];
}>({
  name: '',
  description: '',
  exercises: [],
});

const exerciseOptions = computed<SelectOption[]>(() =>
  availableExercises.value.map((exercise) => ({
    value: exercise.id,
    label: exercise.muscleGroup ? `${exercise.name} (${exercise.muscleGroup})` : exercise.name,
  }))
);

interface FormErrors {
  name?: string;
  description?: string;
  exercises: Record<number, ExerciseRowErrors>;
}

const validationErrors = computed<FormErrors>(() => {
  const result: FormErrors = { exercises: {} };

  try {
    editWorkoutFormSchema.validateSync(form, { abortEarly: false });
    return result;
  } catch (error) {
    if (!(error instanceof ValidationError)) return result;

    error.inner.forEach((item) => {
      if (!item.path) return;

      if (item.path === 'name' && !result.name) {
        result.name = item.message;
        return;
      }

      if (item.path === 'description' && !result.description) {
        result.description = item.message;
        return;
      }

      const match = item.path.match(/^exercises\[(\d+)\]\.(\w+)$/);
      if (match) {
        const idx = Number(match[1]);
        const field = match[2] as keyof ExerciseRowErrors;
        if (!result.exercises[idx]) result.exercises[idx] = {};
        if (!result.exercises[idx][field]) {
          result.exercises[idx][field] = item.message;
        }
      }
    });

    return result;
  }
});

const hasValidationErrors = computed(() => {
  return (
    Boolean(validationErrors.value.name) ||
    Boolean(validationErrors.value.description) ||
    Object.keys(validationErrors.value.exercises).length > 0
  );
});

const isSubmitDisabled = computed(() => {
  return isLoading.value || isSaving.value || hasValidationErrors.value;
});

function createNextKey() {
  exerciseKeyCounter += 1;
  return `exercise-row-${exerciseKeyCounter}`;
}

function resetForm() {
  form.name = '';
  form.description = '';
  form.exercises = [];
  resetLoadError();
  hasSubmitted.value = false;
}

function addExerciseRow() {
  form.exercises.push({
    key: createNextKey(),
    exerciseId: null,
    sets: '3',
    reps: '10',
    restTime: '60',
    observation: '',
    tags: [],
  });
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

async function fetchWorkoutData(workoutId: number) {
  const detail = await loadWorkoutData(workoutId);
  if (!detail) return;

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
  }));
}

watch(
  [isOpen, () => props.workout?.id],
  async ([open, workoutId]) => {
    if (!open) {
      resetForm();
      return;
    }

    if (workoutId) {
      await fetchWorkoutData(workoutId);
    } else {
      resetForm();
      await loadExercises();
    }
  },
  { immediate: true }
);

async function submit() {
  hasSubmitted.value = true;
  if (isSubmitDisabled.value) return;

  const trimmedName = form.name.trim();
  const trimmedDescription = form.description.trim();

  const payload = {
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
  };

  if (props.workout) {
    const updated = await saveWorkout(props.workout, payload);
    if (updated) {
      emits('updated', updated);
      isOpen.value = false;
    }
    return;
  }

  const created = await createWorkout(payload);
  if (created) {
    emits('created', created);
    isOpen.value = false;
  }
}
</script>

<template>
  <Modal
    v-model="isOpen"
    :title="modalTitle"
  >
    <div
      v-if="isLoading"
      data-testId="edit-workout-loading"
      class="flex flex-col gap-4 py-2"
    >
      <div class="h-14 w-full rounded-2xl bg-surface-elevated animate-pulse" />
      <div class="h-14 w-full rounded-2xl bg-surface-elevated animate-pulse" />
      <div class="h-28 w-full rounded-2xl bg-surface-elevated animate-pulse" />
    </div>

    <div
      v-else-if="loadError"
      data-testId="edit-workout-error"
      class="flex flex-col items-center gap-4 py-6 text-center"
    >
      <p class="text-error text-sm font-medium">{{ loadError }}</p>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        data-testId="retry-load-workout-button"
        @click="workout && fetchWorkoutData(workout.id)"
      >
        Tentar novamente
      </Button>
    </div>

    <form
      v-else
      data-testId="edit-workout-form"
      class="flex w-full flex-col gap-4 max-h-[75vh] overflow-y-auto px-1 pb-2"
      novalidate
      @submit.prevent="submit"
    >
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

      <div class="pt-3 border-t border-border flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-base font-semibold text-text-primary">
            Exercícios ({{ form.exercises.length }})
          </h3>

          <button
            type="button"
            data-testId="add-exercise-row-button"
            class="text-xs font-semibold text-background px-3 py-1.5 rounded-2xl bg-primary hover:bg-primary-hover transition-colors cursor-pointer"
            @click="addExerciseRow"
          >
            + Adicionar exercício
          </button>
        </div>

        <div
          v-if="form.exercises.length === 0"
          data-testId="edit-workout-exercises-empty"
          class="p-6 rounded-xl border border-border bg-background flex items-center justify-center text-center"
        >
          <span class="text-text-secondary text-sm italic">
            Nenhum exercício adicionado a este treino.
          </span>
        </div>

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
            :errors="hasSubmitted ? validationErrors.exercises[index] : undefined"
            @remove="removeExerciseRow(index)"
            @moveUp="moveExerciseRow(index, -1)"
            @moveDown="moveExerciseRow(index, 1)"
          />
        </div>
      </div>

      <div class="flex w-full gap-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          isFull
          data-testId="cancel-edit-workout-button"
          @click="isOpen = false"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          size="sm"
          isFull
          data-testId="submit-edit-workout-button"
          :disabled="isSubmitDisabled"
        >
          {{ submitButtonLabel }}
        </Button>
      </div>
    </form>
  </Modal>
</template>
