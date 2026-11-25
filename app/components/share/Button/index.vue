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
    class="font-bold"
    :class="{
      'bg-primary shadow-custom text-white': !disabled && variant == 'primary',
      'bg-white shadow-custom border text-secondary border-secondary': !disabled && variant == 'secondary',
      'bg-red-100 border text-error-500 border-error-500': !disabled && variant == 'danger',
      'bg-primary/60 shadow-custom text-white': disabled && variant != 'danger',
      'bg-red-100/60 shadow-custom border text-error-500/60 border-error-500/60': disabled && variant == 'danger',
      'px-5 py-4 rounded-2xl': size == 'md',
      'px-3 py-2 rounded-xl': size == 'sm',
      'w-full': isFull,
    }"
  >
    <slot />
  </button>
</template>
