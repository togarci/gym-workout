<script lang="ts" setup>
import { ref } from 'vue';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    ariaLabel?: string;
    testId?: string;
    size?: 'sm' | 'md';
    useConfirm?: boolean;
    confirmTitle?: string;
    confirmMessage?: string;
    confirmDescription?: string;
    confirmModalTestId?: string;
  }>(),
  {
    disabled: false,
    ariaLabel: 'Excluir',
    testId: 'delete-button',
    size: 'sm',
    useConfirm: true,
    confirmTitle: 'Confirmar exclusão',
    confirmMessage: 'Deseja realmente excluir este item?',
    confirmDescription: 'Esta ação não poderá ser desfeita.',
    confirmModalTestId: 'confirm-delete-modal',
  }
);

const emits = defineEmits<{
  (e: 'click', event: MouseEvent): void;
  (e: 'confirm'): void;
}>();

const isConfirmOpen = ref(false);

function handleClick(event: MouseEvent) {
  if (props.disabled) return;

  if (props.useConfirm) {
    isConfirmOpen.value = true;
    return;
  }

  emits('click', event);
}

function handleConfirm() {
  emits('confirm');
}
</script>

<template>
  <Button
    v-bind="$attrs"
    type="button"
    variant="danger"
    :size="size"
    :data-testId="testId"
    :aria-label="ariaLabel"
    class="shrink-0 cursor-pointer flex items-center gap-1.5 text-xs"
    :disabled="disabled"
    @click="handleClick"
  >
    <TrashSVG className="size-4 fill-current" />
  </Button>

  <Modal
    v-if="useConfirm"
    v-model="isConfirmOpen"
    :title="confirmTitle"
    useConfirm
    confirmVariant="danger"
    @confirm="handleConfirm"
  >
    <div
      :data-testId="confirmModalTestId"
      class="flex flex-col gap-2"
    >
      <slot name="confirm-content">
        <p class="text-base text-text-primary leading-relaxed">
          {{ confirmMessage }}
        </p>
        <span
          v-if="confirmDescription"
          class="text-xs text-text-secondary"
        >
          {{ confirmDescription }}
        </span>
      </slot>
    </div>
  </Modal>
</template>
