<script lang="ts" setup>
const { className = 'size-6 fill-text-secondary' } = defineProps<{
  className?: string;
}>();
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :class="className"
    viewBox="0 -960 960 960"
  >
    <path d="M480-345 240-585l56-56 184 184 184-184 56 56z" />
  </svg>
</template>
