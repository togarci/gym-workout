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
    class="rounded-[20px] min-h-32 flex justify-start flex-col gap-4 p-4 sm:p-5 glass-card"
  >
    <div class="flex items-center gap-3">
      <div class="size-10 rounded-2xl glass-shimmer shrink-0" />
      <div class="h-6 glass-shimmer rounded-full w-2/3" />
    </div>

    <div class="flex items-center justify-between w-full mt-auto pt-3 border-t border-border/60">
      <div class="h-3.5 glass-shimmer rounded-full w-36" />
      <div class="h-5 glass-shimmer rounded-full w-20" />
    </div>
  </div>
</template>
