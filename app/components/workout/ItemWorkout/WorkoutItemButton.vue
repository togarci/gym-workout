<script lang="ts" setup>
defineProps<{
  label: string;
}>();
</script>

<template>
  <button
    class="text-primary flex items-center gap-1.5 py-1 px-2.5 border rounded-lg border-primary/40 bg-primary/10 hover:bg-primary/20 transition-colors cursor-pointer"
    type="button"
  >
    <span class="font-semibold">{{ label }}</span>
    <slot />
  </button>
</template>
