<script lang="ts" setup>
withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    footerMetric?: string;
    actionLabel?: string;
    testId?: string;
    titleTestId?: string;
    subtitleTestId?: string;
    footerMetricTestId?: string;
  }>(),
  {
    testId: 'entity-card',
  }
);

const emits = defineEmits<{
  (e: 'select'): void;
}>();
</script>

<template>
  <button
    type="button"
    :data-testId="testId"
    class="rounded-[20px] relative glass-card-interactive p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-primary/60 text-left cursor-pointer w-full group"
    @click="emits('select')"
  >
    <div class="flex items-center gap-3 min-w-0 w-full">
      <div
        v-if="$slots.icon"
        class="flex items-center justify-center size-10 rounded-2xl glass-pill shrink-0 transition-transform duration-200 group-hover:scale-105"
      >
        <slot name="icon" />
      </div>

      <div class="flex flex-col gap-0.5 min-w-0">
        <h3
          :data-testId="titleTestId"
          class="text-lg font-semibold tracking-tight text-text-primary truncate"
        >
          {{ title }}
        </h3>
        <span
          v-if="subtitle"
          :data-testId="subtitleTestId"
          class="text-text-secondary text-sm truncate"
        >
          {{ subtitle }}
        </span>
      </div>
    </div>

    <div
      v-if="$slots.default"
      class="flex flex-col gap-1.5 w-full min-w-0"
    >
      <slot />
    </div>

    <div
      v-if="$slots.footer || footerMetric || actionLabel"
      class="pt-3 border-t border-border/70 flex items-center justify-between w-full gap-2"
    >
      <slot name="footer">
        <span
          v-if="footerMetric"
          :data-testId="footerMetricTestId"
          class="text-secondary font-semibold text-xs tabular-nums"
        >
          {{ footerMetric }}
        </span>
        <span
          v-if="actionLabel"
          class="text-primary font-semibold text-xs ml-auto group-hover:translate-x-0.5 transition-transform duration-200"
        >
          {{ actionLabel }}
        </span>
      </slot>
    </div>
  </button>
</template>
