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
const isTestEnv = Boolean(import.meta.env?.VITEST);

function clickOutside(e: MouseEvent) {
  if (e.target === e.currentTarget) isOpen.value = false;
}

function setConfirm() {
  emits('confirm');
  isOpen.value = false;
}
</script>

<template>
  <Teleport
    to="body"
    :disabled="isTestEnv"
  >
    <Transition name="glass-modal">
      <div
        v-if="isOpen"
        @click="clickOutside"
        dataTestId="modal-container"
        class="fixed inset-0 flex p-3 sm:p-5 items-center justify-center w-screen h-screen z-50 bg-[var(--glass-backdrop-scrim)] backdrop-blur-lg"
      >
        <div
          @click.stop
          class="glass-modal-panel glass-floating flex w-full max-w-desktop flex-col text-text-primary rounded-[28px] overflow-hidden"
        >
          <header class="flex items-center border-b border-border/80 justify-between px-4 py-3.5 sm:px-6 sm:py-4">
            <h1 class="text-lg font-semibold tracking-tight text-text-primary">{{ title }}</h1>

            <button
              @click="isOpen = false"
              type="button"
              aria-label="Fechar modal"
              class="cursor-pointer size-8 rounded-full glass-pill hover:bg-[var(--glass-bg-card-hover)] flex items-center justify-center transition-all duration-200 active:scale-90"
            >
              <CloseSVG className="size-4 fill-text-secondary hover:fill-text-primary transition-colors" />
            </button>
          </header>

          <div class="w-full px-4 py-5 sm:p-6">
            <slot />
          </div>

          <div
            v-if="useConfirm"
            class="flex w-full gap-3 px-4 pb-5 sm:px-6 sm:pb-6 pt-1"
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
    </Transition>
  </Teleport>
</template>
