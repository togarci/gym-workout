<script lang="ts" setup>
defineProps<{
  workoutName?: string;
  studentName?: string;
}>();

const emits = defineEmits<{
  (e: 'confirm'): void;
}>();

const isOpen = defineModel<boolean>({ default: false });
</script>

<template>
  <Modal
    v-model="isOpen"
    title="Desvincular Treino"
    useConfirm
    confirmVariant="danger"
    @confirm="emits('confirm')"
  >
    <div
      data-testId="confirm-delete-modal"
      class="flex flex-col gap-2"
    >
      <p class="text-base text-secondary leading-relaxed">
        Deseja realmente desvincular o treino
        <strong class="font-semibold">{{ workoutName }}</strong>
        de
        <strong class="font-semibold">{{ studentName }}</strong>?
      </p>
      <span class="text-xs text-gray-700">
        Esta ação removerá o vínculo deste treino com o aluno.
      </span>
    </div>
  </Modal>
</template>
