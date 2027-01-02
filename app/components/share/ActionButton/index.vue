<script lang="ts" setup>
withDefaults(
  defineProps<{
    type?: HTMLButtonElement['type'];
    disabled?: boolean;
    ariaLabel?: string;
    testId?: string;
  }>(),
  {
    type: 'button',
    disabled: false,
    testId: 'action-button',
  }
);

const emits = defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :data-testId="testId"
    class="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-background px-3.5 py-2 rounded-full bg-primary hover:bg-primary-hover glass-primary-sheen transition-all duration-200 ease-[var(--ease-spring)] active:scale-[0.97] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
    @click="emits('click', $event)"
  >
    <slot />
  </button>
</template>
