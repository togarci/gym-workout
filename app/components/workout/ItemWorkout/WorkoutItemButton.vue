<script lang="ts" setup>
defineProps<{
  label: string;
}>();
</script>

<template>
  <button
    class="text-primary flex items-center gap-1.5 py-1.5 px-3 border rounded-full border-primary/35 bg-primary/12 hover:bg-primary/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 active:scale-95 cursor-pointer text-xs tabular-nums"
    type="button"
  >
    <span class="font-semibold">{{ label }}</span>
    <slot />
  </button>
</template>
