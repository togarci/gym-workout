<script lang="ts" setup>
withDefaults(
  defineProps<{
    testId?: string;
  }>(),
  {
    testId: 'student-form-loading',
  }
);
</script>

<template>
  <div
    :data-testId="testId"
    class="flex flex-col gap-6"
  >
    <div class="glass-surface rounded-[28px] px-4 py-5 sm:p-6 flex flex-col gap-4">
      <div class="h-6 w-48 rounded-full glass-shimmer" />
      <div class="h-14 w-full rounded-2xl glass-shimmer" />
      <div class="h-14 w-full rounded-2xl glass-shimmer" />
      <div class="h-14 w-full rounded-2xl glass-shimmer" />
    </div>

    <div class="glass-surface rounded-[28px] px-4 py-5 sm:p-6 flex flex-col gap-4">
      <div class="flex items-center justify-between gap-2">
        <div class="h-6 w-44 rounded-full glass-shimmer" />
        <div class="h-9 w-36 rounded-full glass-shimmer" />
      </div>
      <div class="h-20 w-full rounded-[20px] glass-shimmer" />
      <div class="h-20 w-full rounded-[20px] glass-shimmer" />
    </div>

    <div class="flex justify-end gap-3">
      <div class="h-10 w-32 rounded-full glass-shimmer" />
      <div class="h-10 w-40 rounded-full glass-shimmer" />
    </div>
  </div>
</template>
