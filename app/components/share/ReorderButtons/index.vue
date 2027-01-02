<script lang="ts" setup>
withDefaults(
  defineProps<{
    canMoveUp?: boolean;
    canMoveDown?: boolean;
    upAriaLabel?: string;
    downAriaLabel?: string;
    upTestId?: string;
    downTestId?: string;
  }>(),
  {
    canMoveUp: true,
    canMoveDown: true,
    upAriaLabel: 'Mover para cima',
    downAriaLabel: 'Mover para baixo',
    upTestId: 'move-up-button',
    downTestId: 'move-down-button',
  }
);

const emits = defineEmits<{
  (e: 'moveUp'): void;
  (e: 'moveDown'): void;
}>();
</script>

<template>
  <div class="inline-flex items-center rounded-full glass-pill p-0.5 gap-0.5">
    <button
      type="button"
      :aria-label="upAriaLabel"
      :data-testId="upTestId"
      :disabled="!canMoveUp"
      class="size-7 rounded-full flex items-center justify-center text-xs font-bold text-primary hover:bg-[var(--glass-bg-card-hover)] hover:text-text-primary transition-all duration-200 active:scale-90 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:active:scale-100"
      @click="emits('moveUp')"
    >
      ↑
    </button>
    <button
      type="button"
      :aria-label="downAriaLabel"
      :data-testId="downTestId"
      :disabled="!canMoveDown"
      class="size-7 rounded-full flex items-center justify-center text-xs font-bold text-primary hover:bg-[var(--glass-bg-card-hover)] hover:text-text-primary transition-all duration-200 active:scale-90 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:active:scale-100"
      @click="emits('moveDown')"
    >
      ↓
    </button>
  </div>
</template>
