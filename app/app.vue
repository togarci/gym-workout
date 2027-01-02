<script lang="ts" setup>
import { computed } from 'vue';
import { useTheme } from '~/composables/useTheme';

const { theme, isLight } = useTheme();

useHead({
  htmlAttrs: {
    'data-theme': theme,
  },
  meta: [
    {
      name: 'theme-color',
      content: computed(() => (isLight.value ? '#E6ECF8' : '#050C0B')),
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
