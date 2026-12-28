<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';
import { toast } from 'vue3-toastify';
import { registerExercise, updateExercise, type Exercise } from '~/services/exercise';
import { getApiErrorMessage, getApiErrorStatus } from '~/utils/error';
import type { SelectOption } from '~/components/share/Select/index.vue';
import { hasEditExerciseFormErrors, validateEditExerciseForm, type EditExerciseFormValues } from './schema';

const props = withDefaults(
  defineProps<{
    exercise?: Exercise | null;
    muscleGroupOptions?: SelectOption[];
  }>(),
  {
    exercise: null,
    muscleGroupOptions: () => [],
  }
);

const emits = defineEmits<{
  (e: 'created', exercise: Exercise): void;
  (e: 'updated', exercise: Exercise): void;
}>();

const isOpen = defineModel<boolean>({ default: false });

const isSaving = ref(false);
const hasSubmitted = ref(false);

const form = reactive<EditExerciseFormValues>({
  name: '',
  muscleGroup: '',
});

const isEditMode = computed(() => Boolean(props.exercise));

const modalTitle = computed(() => (isEditMode.value ? 'Editar Exercício' : 'Novo Exercício'));

const submitButtonLabel = computed(() => {
  if (isEditMode.value) {
    return isSaving.value ? 'Salvando...' : 'Salvar alterações';
  }
  return isSaving.value ? 'Cadastrando...' : 'Cadastrar';
});

const resolvedMuscleGroupOptions = computed<SelectOption[]>(() => {
  const baseOptions: SelectOption[] = [{ label: 'Sem grupo muscular', value: '' }];
  const existingValues = new Set<string>(['']);

  for (const option of props.muscleGroupOptions) {
    const val = String(option.value);
    if (!existingValues.has(val)) {
      existingValues.add(val);
      baseOptions.push(option);
    }
  }

  const currentGroup = props.exercise?.muscleGroup?.trim();
  if (currentGroup && !existingValues.has(currentGroup)) {
    baseOptions.push({ label: currentGroup, value: currentGroup });
  }

  return baseOptions;
});

const validationErrors = computed(() => validateEditExerciseForm(form));
const hasValidationErrors = computed(() => hasEditExerciseFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => isSaving.value || hasValidationErrors.value);

function resetForm() {
  form.name = '';
  form.muscleGroup = '';
  hasSubmitted.value = false;
}

watch(
  [isOpen, () => props.exercise],
  ([open, exercise]) => {
    if (!open) {
      resetForm();
      return;
    }

    if (exercise) {
      form.name = exercise.name || '';
      form.muscleGroup = exercise.muscleGroup || '';
      hasSubmitted.value = false;
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

async function submit() {
  hasSubmitted.value = true;
  if (isSubmitDisabled.value) return;

  isSaving.value = true;
  try {
    const trimmedName = form.name.trim();
    const trimmedMuscleGroup = form.muscleGroup.trim() || null;

    if (props.exercise) {
      const response = await updateExercise({
        id: props.exercise.id,
        name: trimmedName,
        muscleGroup: trimmedMuscleGroup,
      });

      const updatedExercise: Exercise = {
        ...response.data,
        _count: response.data._count ?? props.exercise._count,
      };

      toast.success(response.message || 'Exercício atualizado com sucesso!');
      emits('updated', updatedExercise);
      isOpen.value = false;
      return;
    }

    const response = await registerExercise({
      name: trimmedName,
      muscleGroup: trimmedMuscleGroup,
    });

    const createdExercise: Exercise = {
      ...response.data,
      _count: response.data._count ?? { workouts: 0 },
    };

    toast.success(response.message || 'Exercício cadastrado com sucesso!');
    emits('created', createdExercise);
    isOpen.value = false;
  } catch (error: unknown) {
    const status = getApiErrorStatus(error);
    toast.error(
      status === 409
        ? 'Já existe um exercício cadastrado com este nome.'
        : getApiErrorMessage(
            error,
            isEditMode.value
              ? 'Não foi possível atualizar o exercício.'
              : 'Não foi possível cadastrar o exercício.'
          )
    );
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <Modal
    v-model="isOpen"
    :title="modalTitle"
  >
    <form
      data-testId="edit-exercise-form"
      class="flex w-full min-h-[75vh] flex-col gap-4 max-h-[75vh] overflow-y-auto px-1 pb-2"
      novalidate
      @submit.prevent="submit"
    >
      <Input
        v-model="form.name"
        type="text"
        name="exercise-name"
        label="Nome do exercício"
        placeholder="Ex: Supino Reto com Barra"
        :error="hasSubmitted || form.name.length > 0 ? validationErrors.name : undefined"
      />

      <Select
        v-model="form.muscleGroup"
        name="exercise-muscle-group"
        label="Grupo muscular"
        placeholder="Selecione o grupo muscular"
        searchable
        searchPlaceholder="Buscar grupo muscular..."
        :options="resolvedMuscleGroupOptions"
        :error="validationErrors.muscleGroup"
      />

      <div class="flex w-full gap-2 pt-2 mt-auto">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          isFull
          data-testId="cancel-edit-exercise-button"
          @click="isOpen = false"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          size="sm"
          isFull
          data-testId="submit-edit-exercise-button"
          :disabled="isSubmitDisabled"
        >
          {{ submitButtonLabel }}
        </Button>
      </div>
    </form>
  </Modal>
</template>
