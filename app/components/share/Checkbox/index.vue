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
    role="checkbox"
    :aria-checked="!!model"
    :disabled="disabled"
    @click="toggle"
    class="size-6 shrink-0 overflow-hidden cursor-pointer border rounded-full flex items-center justify-center transition-colors focus:outline-none disabled:cursor-not-allowed"
    :class="{
      'bg-secondary border-secondary': model && !disabled,
      'bg-surface-elevated border-border': !model && !disabled,
      'bg-surface-elevated border-text-secondary/40 opacity-60': model && disabled,
      'bg-surface border-border opacity-50': !model && disabled,
    }"
  >
    <CheckboxSVG
      v-if="model"
      :className="disabled ? 'fill-none size-3.5 text-text-secondary' : 'fill-none size-3.5 text-background'"
    />
  </button>
</template>
