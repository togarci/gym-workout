<script lang="ts" setup>
withDefaults(
  defineProps<{
    testId?: string;
  }>(),
  {
    testId: 'edit-workout-loading',
  }
);
</script>

<template>
  <div
    :data-testId="testId"
    class="flex flex-col gap-4 py-2"
  >
    <div class="h-14 w-full rounded-2xl bg-surface-elevated animate-pulse" />
    <div class="h-14 w-full rounded-2xl bg-surface-elevated animate-pulse" />
    <div class="h-28 w-full rounded-2xl bg-surface-elevated animate-pulse" />
  </div>
</template>
