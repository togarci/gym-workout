<script setup lang="ts">
const emits = defineEmits<{
  click: [event: MouseEvent];
}>();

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
    @click="emits('click', $event)"
    :type="type"
    :disabled="disabled"
    class="font-semibold tracking-tight transition-all duration-200 ease-[var(--ease-spring)] active:scale-[0.97] disabled:active:scale-100"
    :class="{
      'bg-primary hover:bg-primary-hover glass-primary-sheen cursor-pointer text-background':
        !disabled && variant == 'primary',
      'bg-surface-elevated glass-pill hover:bg-[var(--glass-bg-card-hover)] cursor-pointer border text-text-primary border-border':
        !disabled && variant == 'secondary',
      'bg-error/15 hover:bg-error/25 cursor-pointer border text-error border-error/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]':
        !disabled && variant == 'danger',
      'bg-primary/40 cursor-not-allowed text-background/70':
        disabled && variant == 'primary',
      'bg-surface-elevated/50 cursor-not-allowed border text-text-secondary/60 border-border/60':
        disabled && variant == 'secondary',
      'bg-error/10 cursor-not-allowed border text-error/50 border-error/30':
        disabled && variant == 'danger',
      'px-5 py-4 rounded-full': size == 'md',
      'px-3 py-2 rounded-full text-sm': size == 'sm',
      'w-full': isFull,
    }"
  >
    <slot />
  </button>
</template>
