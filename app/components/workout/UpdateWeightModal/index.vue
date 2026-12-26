<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';
import { toast } from 'vue3-toastify';
import {
  updateWorkoutExerciseWeight,
  type StudentWorkoutExercise,
} from '~/services/workout';
import {
  hasUpdateWeightFormErrors,
  validateUpdateWeightForm,
  type UpdateWeightFormValues,
} from './schema';

const props = defineProps<{
  exercise?: StudentWorkoutExercise | null;
}>();

const emits = defineEmits<{
  (e: 'updated', exerciseId: number, weight: string | null): void;
}>();

const isOpen = defineModel<boolean>({ default: false });

const isSaving = ref(false);
const hasSubmitted = ref(false);

const form = reactive<UpdateWeightFormValues>({
  weight: '',
});

const validationErrors = computed(() => validateUpdateWeightForm(form));
const hasValidationErrors = computed(() => hasUpdateWeightFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => isSaving.value || hasValidationErrors.value || !props.exercise);

watch(
  [isOpen, () => props.exercise],
  ([open, exercise]) => {
    if (!open) {
      form.weight = '';
      hasSubmitted.value = false;
      return;
    }

    form.weight = exercise?.weight ?? '';
    hasSubmitted.value = false;
  },
  { immediate: true }
);

async function submit() {
  hasSubmitted.value = true;
  if (isSubmitDisabled.value || !props.exercise) return;

  isSaving.value = true;
  try {
    const trimmedWeight = form.weight.trim() || null;

    const response = await updateWorkoutExerciseWeight({
      id: props.exercise.id,
      weight: trimmedWeight,
    });

    toast.success(response?.message || 'Peso atualizado com sucesso!');
    emits('updated', props.exercise.id, trimmedWeight);
    isOpen.value = false;
  } catch (error: any) {
    const message = error?.response?.data?.message || error?.data?.message || error?.message;
    toast.error(message || 'Não foi possível atualizar o peso.');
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
        v-model="form.weight"
        type="text"
        name="exercise-weight"
        label="Carga (kg)"
        placeholder="Ex: 45"
        :error="hasSubmitted || form.weight.length > 0 ? validationErrors.weight : undefined"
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
