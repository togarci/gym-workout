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
    class="inline-flex items-center justify-center gap-1 text-xs font-semibold text-background px-3 py-1.5 rounded-2xl bg-primary hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
    @click="emits('click', $event)"
  >
    <slot />
  </button>
</template>
