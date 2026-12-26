<script lang="ts" setup></script>

<template>
  <div class="w-full">
    <div
      data-testId="item-workout-skeleton"
      class="flex flex-col px-5 py-4 bg-background border border-border rounded-2xl gap-2.5 animate-pulse"
    >
      <div class="flex items-center justify-between w-full">
        <div class="h-6 bg-surface-elevated rounded-md w-1/2" />
        <div class="h-6 w-6 bg-surface-elevated rounded-full" />
      </div>

      <div class="flex items-center text-base gap-3 mt-1">
        <div class="h-5 bg-surface-elevated rounded-md w-16" />
        <div class="h-5 bg-surface-elevated rounded-md w-16" />
        <div class="h-7 bg-surface-elevated rounded-lg w-16 ml-auto" />
      </div>
    </div>
  </div>
</template>
