<script lang="ts" setup>
withDefaults(
  defineProps<{
    testId?: string;
  }>(),
  {
    testId: 'select-workout-skeleton',
  }
);
</script>

<template>
  <div
    :data-testId="testId"
    class="rounded-2xl min-h-32 flex justify-start flex-col gap-4 p-5 bg-surface border border-border animate-pulse"
  >
    <div class="flex items-center gap-3">
      <div class="size-6 rounded-md bg-surface-elevated shrink-0" />
      <div class="h-6 bg-surface-elevated rounded-md w-2/3" />
    </div>

    <div class="flex items-center justify-between w-full mt-auto pt-2">
      <div class="h-4 bg-surface-elevated rounded-md w-36" />
      <div class="h-4 bg-surface-elevated rounded-md w-20" />
    </div>
  </div>
</template>
