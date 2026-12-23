<script setup lang="ts">
withDefaults(
  defineProps<{
    message: string;
    testId?: string;
  }>(),
  {
    testId: 'custom-select-empty',
  }
);
</script>

<template>
  <li
    :data-testId="testId"
    class="px-4 py-3 text-sm italic text-text-secondary"
  >
    {{ message }}
  </li>
</template>
