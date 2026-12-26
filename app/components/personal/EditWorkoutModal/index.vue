<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';
import { useEditWorkout } from '~/composables/useEditWorkout';
import type { WorkoutListItem } from '~/services/workout';
import type { SelectOption } from '~/components/share/Select/index.vue';
import { hasEditWorkoutFormErrors, validateEditWorkoutForm, type EditWorkoutFormValues } from './schema';

const props = defineProps<{
  workout?: WorkoutListItem | null;
}>();

const emits = defineEmits<{
  (e: 'created', workout: WorkoutListItem): void;
  (e: 'updated', workout: WorkoutListItem): void;
  (e: 'deleted', workoutId: number): void;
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
  isDeleting,
  loadError,
  availableExercises,
  resetLoadError,
  loadExercises,
  loadWorkoutData,
  createWorkout,
  saveWorkout,
  removeWorkout,
} = useEditWorkout();

let exerciseKeyCounter = 0;

const form = reactive<EditWorkoutFormValues>({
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

const validationErrors = computed(() => validateEditWorkoutForm(form));

const hasValidationErrors = computed(() => hasEditWorkoutFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => {
  return isLoading.value || isSaving.value || isDeleting.value || hasValidationErrors.value;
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
  form.exercises = [
    {
      key: createNextKey(),
      exerciseId: null,
      sets: '3',
      reps: '10',
      restTime: '60',
      observation: '',
      tags: [],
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

async function handleDeleteWorkout() {
  if (!props.workout || isDeleting.value) return;

  const deleted = await removeWorkout(props.workout.id);
  if (deleted) {
    emits('deleted', props.workout.id);
    isOpen.value = false;
  }
}
</script>

<template>
  <Modal
    v-model="isOpen"
    :title="modalTitle"
  >
    <EditWorkoutModalSkeleton v-if="isLoading" />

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
      <div class="flex items-center gap-3">
        <Input
          v-model="form.name"
          type="text"
          name="workout-name"
          label="Nome do treino"
          placeholder="Ex: Treino A - Peito e Tríceps"
          :error="hasSubmitted || form.name.length > 0 ? validationErrors.name : undefined"
        />

        <DeleteButton
          v-if="isEditMode"
          testId="delete-workout-button"
          ariaLabel="Excluir treino"
          class="mt-7"
          size="md"
          confirmTitle="Excluir Treino"
          :disabled="isDeleting || isSaving"
          @confirm="handleDeleteWorkout"
        >
          <template #confirm-content>
            <p class="text-base text-text-primary leading-relaxed">
              Deseja realmente excluir o treino
              <strong class="font-semibold text-primary">{{ workout?.name }}</strong
              >?
            </p>
            <span class="text-xs text-text-secondary"> Esta ação removerá o treino permanentemente. </span>
          </template>
        </DeleteButton>
      </div>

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
          <h3 class="text-base font-semibold text-text-primary">Exercícios ({{ form.exercises.length }})</h3>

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
          testId="edit-workout-exercises-empty"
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
