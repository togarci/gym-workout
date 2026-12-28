<script lang="ts" setup>
import { computed } from 'vue';
import { useTheme } from '~/composables/useTheme';
import SunSVG from '~/components/share/SVG/SunSVG.vue';
import MoonSVG from '~/components/share/SVG/MoonSVG.vue';

const { isLight, toggleTheme } = useTheme();

withDefaults(
  defineProps<{
    isFixed?: boolean;
  }>(),
  {
    isFixed: true,
  }
);

const actionLabel = computed(() => (isLight.value ? 'Ativar modo escuro' : 'Ativar modo claro'));
</script>

<template>
  <div
    data-testId="theme-toggle-container"
    :class="{ 'fixed top-10 right-10 z-30': isFixed, relative: !isFixed }"
  >
    <Tooltip
      :text="actionLabel"
      position="left"
    >
      <button
        type="button"
        :aria-label="actionLabel"
        :aria-pressed="isLight"
        data-testId="theme-toggle-button"
        class="p-2 rounded-2xl bg-surface hover:bg-background border border-border hover:border-primary/50 flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110"
        @click="toggleTheme"
      >
        <span
          v-if="isLight"
          data-testId="theme-icon-moon"
          class="flex items-center justify-center"
        >
          <MoonSVG className="size-6 fill-text-primary" />
        </span>
        <span
          v-else
          data-testId="theme-icon-sun"
          class="flex items-center justify-center"
        >
          <SunSVG className="size-6 fill-text-primary" />
        </span>
      </button>
    </Tooltip>
  </div>
</template>
