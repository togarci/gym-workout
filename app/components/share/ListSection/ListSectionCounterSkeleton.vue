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
    class="h-6 w-44 glass-shimmer rounded-full"
  />
</template>
