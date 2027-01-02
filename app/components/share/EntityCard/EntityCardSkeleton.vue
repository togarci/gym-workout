<script lang="ts" setup>
withDefaults(
  defineProps<{
    testId?: string;
  }>(),
  {
    testId: 'entity-card-skeleton',
  }
);
</script>

<template>
  <div
    :data-testId="testId"
    class="rounded-[20px] glass-card p-4 sm:p-5 flex flex-col justify-between gap-4"
  >
    <div class="flex items-center gap-3 min-w-0">
      <div class="size-10 rounded-2xl glass-shimmer shrink-0" />
      <div class="flex flex-col gap-2 flex-1 min-w-0">
        <div class="h-5 glass-shimmer rounded-full w-40" />
        <div class="h-3.5 glass-shimmer rounded-full w-28" />
      </div>
    </div>

    <div class="flex flex-col gap-2">
      <div class="h-3.5 glass-shimmer rounded-full w-48" />
      <div class="h-3.5 glass-shimmer rounded-full w-56" />
    </div>

    <div class="pt-3 border-t border-border/70 flex items-center justify-between">
      <div class="h-3.5 glass-shimmer rounded-full w-20" />
      <div class="h-3.5 glass-shimmer rounded-full w-24" />
    </div>
  </div>
</template>
