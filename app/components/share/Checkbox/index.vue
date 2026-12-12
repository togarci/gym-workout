<script lang="ts" setup>
const model = defineModel();
</script>

<template>
  <div
    @click="model = !model"
    class="size-6 overflow-hidden cursor-pointer border rounded-full flex items-center justify-center transition-colors"
    :class="model ? 'bg-secondary border-secondary' : 'bg-surface-elevated border-border'"
  >
    <CheckboxSVG v-if="model" />
  </div>
</template>
