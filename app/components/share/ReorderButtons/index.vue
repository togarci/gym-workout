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
  <div class="flex items-center gap-1.5">
    <button
      type="button"
      :aria-label="upAriaLabel"
      :data-testId="upTestId"
      :disabled="!canMoveUp"
      class="px-2 py-1 rounded-xl bg-surface border border-border text-sm font-bold text-primary hover:text-text-primary hover:border-primary/50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      @click="emits('moveUp')"
    >
      ↑
    </button>
    <button
      type="button"
      :aria-label="downAriaLabel"
      :data-testId="downTestId"
      :disabled="!canMoveDown"
      class="px-2 py-1 rounded-xl bg-surface border border-border text-sm font-bold text-primary hover:text-text-primary hover:border-primary/50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      @click="emits('moveDown')"
    >
      ↓
    </button>
  </div>
</template>
