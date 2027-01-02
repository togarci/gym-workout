<script lang="ts" setup>
import { computed } from 'vue';
import { useTheme } from '~/composables/useTheme';
import SunSVG from '~/components/share/SVG/SunSVG.vue';
import MoonSVG from '~/components/share/SVG/MoonSVG.vue';

const { isLight, toggleTheme } = useTheme();

withDefaults(
  defineProps<{
    isFixed?: boolean;
    tooltipPosition?: 'right' | 'top' | 'bottom' | 'left';
    variant?: 'floating' | 'dock';
  }>(),
  {
    isFixed: true,
    tooltipPosition: 'left',
    variant: 'floating',
  }
);

const actionLabel = computed(() => (isLight.value ? 'Ativar modo escuro' : 'Ativar modo claro'));
</script>

<template>
  <div
    data-testId="theme-toggle-container"
    :class="{ 'fixed top-5 right-5 z-30': isFixed, relative: !isFixed }"
  >
    <Tooltip
      :text="actionLabel"
      :position="tooltipPosition"
    >
      <button
        type="button"
        :aria-label="actionLabel"
        :aria-pressed="isLight"
        data-testId="theme-toggle-button"
        class="flex items-center justify-center cursor-pointer transition-all duration-200 ease-[var(--ease-spring)] active:scale-95"
        :class="
          variant === 'dock'
            ? 'p-3 rounded-2xl glass-pill hover:bg-[var(--glass-bg-card-hover)] hover:border-primary/50 hover:scale-110'
            : 'size-11 rounded-full glass-floating hover:border-primary/50 hover:scale-105'
        "
        @click="toggleTheme"
      >
        <span
          v-if="isLight"
          data-testId="theme-icon-moon"
          class="flex items-center justify-center"
        >
          <MoonSVG className="size-5 fill-text-primary" />
        </span>
        <span
          v-else
          data-testId="theme-icon-sun"
          class="flex items-center justify-center"
        >
          <SunSVG className="size-5 fill-text-primary" />
        </span>
      </button>
    </Tooltip>
  </div>
</template>
