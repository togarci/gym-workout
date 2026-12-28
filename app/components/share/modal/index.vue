<script lang="ts" setup>
const { confirmVariant = 'primary' } = defineProps<{
  title: string;
  useConfirm?: boolean;
  confirmVariant?: 'primary' | 'secondary' | 'danger';
}>();

const emits = defineEmits<{
  confirm: [];
}>();
const isOpen = defineModel<boolean>({ default: false });

function clickOutside(e: MouseEvent) {
  if (e.target === e.currentTarget) isOpen.value = false;
}

function setConfirm() {
  emits('confirm');
  isOpen.value = false;
}
</script>

<template>
  <div
    v-if="isOpen"
    @click="clickOutside"
    dataTestId="modal-container"
    class="fixed flex p-5 items-center justify-center top-0 right-0 w-screen h-screen z-50 bg-black/70 backdrop-blur-lg"
  >
    <div
      @click.stop
      class="flex w-full max-w-desktop flex-col bg-surface border border-border text-text-primary rounded-2xl"
    >
      <header class="flex items-center border-b border-border justify-between p-4">
        <h1 class="text-lg font-semibold text-primary">{{ title }}</h1>

        <button
          @click="isOpen = false"
          type="button"
          class="cursor-pointer"
        >
          <CloseSVG className="size-6 fill-text-secondary hover:fill-text-primary transition-colors" />
        </button>
      </header>

      <div class="w-full p-5">
        <slot />
      </div>

      <div
        v-if="useConfirm"
        class="flex w-full gap-2 p-5"
      >
        <Button
          data-testId="modal-cancel-button"
          @click="isOpen = false"
          variant="secondary"
          size="sm"
          isFull
        >
          Cancelar
        </Button>
        <Button
          data-testId="modal-confirm-button"
          @click="setConfirm"
          :variant="confirmVariant"
          size="sm"
          isFull
        >
          Confirmar
        </Button>
      </div>
    </div>
  </div>
</template>
