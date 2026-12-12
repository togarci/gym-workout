<script setup lang="ts">
const emits = defineEmits(['click']);

const {
  type = 'button',
  variant = 'primary',
  size = 'md',
} = defineProps<{
  disabled?: boolean;
  type?: HTMLButtonElement['type'];
  isFull?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'md' | 'sm';
}>();
</script>

<template>
  <button
    @click="emits('click')"
    :type="type"
    :disabled="disabled"
    class="font-bold transition-colors"
    :class="{
      'bg-primary hover:bg-primary-hover shadow-custom cursor-pointer text-background':
        !disabled && variant == 'primary',
      'bg-surface-elevated hover:bg-surface shadow-custom cursor-pointer border text-text-primary border-border':
        !disabled && variant == 'secondary',
      'bg-error/15 hover:bg-error/25 shadow-custom cursor-pointer border text-error border-error/60':
        !disabled && variant == 'danger',
      'bg-primary/40 shadow-custom cursor-not-allowed text-background/70':
        disabled && variant == 'primary',
      'bg-surface-elevated/50 shadow-custom cursor-not-allowed border text-text-secondary/60 border-border/60':
        disabled && variant == 'secondary',
      'bg-error/10 shadow-custom cursor-not-allowed border text-error/50 border-error/30':
        disabled && variant == 'danger',
      'px-5 py-4 rounded-2xl': size == 'md',
      'px-3 py-2 rounded-xl': size == 'sm',
      'w-full': isFull,
    }"
  >
    <slot />
  </button>
</template>
