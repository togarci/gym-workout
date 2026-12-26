<script lang="ts" setup>
import { computed } from 'vue';
import { useTheme } from '~/composables/useTheme';

const { theme, isLight } = useTheme();

useHead({
  htmlAttrs: {
    'data-theme': computed(() => theme.value),
  },
  meta: [
    {
      name: 'theme-color',
      content: computed(() => (isLight.value ? '#F8F9FA' : '#0D0F12')),
    },
  ],
});
</script>

<template>
  <div>
    <VitePwaManifest />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
