<script lang="ts" setup>
const model = defineModel<boolean>({ default: false });

const props = defineProps<{
  disabled?: boolean;
}>();

function toggle() {
  if (props.disabled) return;
  model.value = !model.value;
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="!!model"
    :disabled="disabled"
    @click="toggle"
    class="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full cursor-pointer border p-0.5 transition-all duration-300 ease-[var(--ease-spring)] disabled:opacity-50 disabled:cursor-not-allowed"
    :class="
      model
        ? 'bg-secondary border-secondary shadow-[var(--glass-secondary-glow),inset_0_1px_2px_rgba(0,0,0,0.18)]'
        : 'bg-surface-elevated glass-well border-border'
    "
  >
    <span
      class="inline-block size-5 rounded-full transition-all duration-300 ease-[var(--ease-bounce)] shadow-[0_2px_6px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.85)]"
      :class="model ? 'translate-x-5 bg-white' : 'translate-x-0.5 bg-white/90'"
    />
  </button>
</template>
