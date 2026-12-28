<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { toast } from 'vue3-toastify';
import {
  updateWorkoutExerciseWeight,
  type StudentWorkoutExercise,
} from '~/services/workout';
import { getApiErrorMessage } from '~/utils/error';
import {
  hasUpdateWeightFormErrors,
  validateUpdateWeightForm,
  type UpdateWeightFormValues,
} from './schema';

const props = defineProps<{
  exercise?: StudentWorkoutExercise | null;
}>();

const emits = defineEmits<{
  updated: [exerciseId: number, weight: string | null];
}>();

const isOpen = defineModel<boolean>({ default: false });

const isSaving = ref(false);
const hasSubmitted = ref(false);

const weight = ref('');

const validationErrors = computed(() => validateUpdateWeightForm({ weight: weight.value }));
const hasValidationErrors = computed(() => hasUpdateWeightFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => isSaving.value || hasValidationErrors.value || !props.exercise);

watch(
  [isOpen, () => props.exercise],
  ([open, exercise]) => {
    if (!open) {
      weight.value = '';
      hasSubmitted.value = false;
      return;
    }

    weight.value = exercise?.weight ?? '';
    hasSubmitted.value = false;
  },
  { immediate: true }
);

async function submit() {
  hasSubmitted.value = true;
  if (isSubmitDisabled.value || !props.exercise) return;

  isSaving.value = true;
  try {
    const trimmedWeight = weight.value.trim() || null;

    const response = await updateWorkoutExerciseWeight({
      id: props.exercise.id,
      weight: trimmedWeight,
    });

    toast.success(response?.message || 'Peso atualizado com sucesso!');
    emits('updated', props.exercise.id, trimmedWeight);
    isOpen.value = false;
  } catch (error: unknown) {
    toast.error(getApiErrorMessage(error, 'Não foi possível atualizar o peso.'));
  } finally {
    isSaving.value = false;
  }
}
</script>

<template>
  <Modal
    v-model="isOpen"
    :title="exercise ? `Peso — ${exercise.name}` : 'Peso'"
  >
    <form
      data-testId="update-weight-form"
      class="flex w-full flex-col gap-4"
      novalidate
      @submit.prevent="submit"
    >
      <Input
        v-model="weight"
        type="text"
        name="exercise-weight"
        label="Carga (kg)"
        placeholder="Ex: 45"
        :error="hasSubmitted || weight.length > 0 ? validationErrors.weight : undefined"
      />

      <div class="flex w-full gap-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          isFull
          data-testId="cancel-update-weight-button"
          @click="isOpen = false"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          size="sm"
          isFull
          data-testId="submit-update-weight-button"
          :disabled="isSubmitDisabled"
        >
          {{ isSaving ? 'Salvando...' : 'Salvar' }}
        </Button>
      </div>
    </form>
  </Modal>
</template>
