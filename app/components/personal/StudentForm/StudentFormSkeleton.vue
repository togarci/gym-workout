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
    <div class="bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4">
      <div class="h-6 w-48 rounded-xl bg-surface-elevated animate-pulse" />
      <div class="h-14 w-full rounded-2xl bg-surface-elevated animate-pulse" />
      <div class="h-14 w-full rounded-2xl bg-surface-elevated animate-pulse" />
      <div class="h-14 w-full rounded-2xl bg-surface-elevated animate-pulse" />
    </div>

    <div class="bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4">
      <div class="flex items-center justify-between gap-2">
        <div class="h-6 w-44 rounded-xl bg-surface-elevated animate-pulse" />
        <div class="h-9 w-36 rounded-xl bg-surface-elevated animate-pulse" />
      </div>
      <div class="h-20 w-full rounded-2xl bg-surface-elevated animate-pulse" />
      <div class="h-20 w-full rounded-2xl bg-surface-elevated animate-pulse" />
    </div>

    <div class="flex justify-end gap-3">
      <div class="h-11 w-32 rounded-2xl bg-surface-elevated animate-pulse" />
      <div class="h-11 w-40 rounded-2xl bg-surface-elevated animate-pulse" />
    </div>
  </div>
</template>
