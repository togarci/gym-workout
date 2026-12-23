<script lang="ts" setup>
withDefaults(
  defineProps<{
    testId?: string;
  }>(),
  {
    testId: 'workout-title-skeleton',
  }
);
</script>

<template>
  <div
    :data-testId="testId"
    class="h-6 animate-pulse bg-surface-elevated rounded-md w-full"
  />
</template>
