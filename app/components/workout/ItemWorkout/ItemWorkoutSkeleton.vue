<script lang="ts" setup></script>

<template>
  <div class="w-full">
    <div
      data-testId="item-workout-skeleton"
      class="flex flex-col px-3.5 py-3.5 sm:px-5 sm:py-4 glass-card rounded-[20px] gap-3"
    >
      <div class="flex items-center justify-between w-full">
        <div class="h-5 glass-shimmer rounded-full w-1/2" />
        <div class="h-6 w-6 glass-shimmer rounded-full" />
      </div>

      <div class="flex items-center text-base gap-2 mt-0.5">
        <div class="h-6 glass-shimmer rounded-full w-20" />
        <div class="h-6 glass-shimmer rounded-full w-20" />
        <div class="h-7 glass-shimmer rounded-full w-16 ml-auto" />
      </div>
    </div>
  </div>
</template>
