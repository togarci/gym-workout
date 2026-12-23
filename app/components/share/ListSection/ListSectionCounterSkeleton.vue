<script lang="ts" setup>
withDefaults(
  defineProps<{
    testId?: string;
  }>(),
  {
    testId: 'list-counter-skeleton',
  }
);
</script>

<template>
  <div
    :data-testId="testId"
    class="h-4 w-44 bg-surface-elevated rounded-md animate-pulse"
  />
</template>
