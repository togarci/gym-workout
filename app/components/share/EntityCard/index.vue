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
    class="rounded-2xl relative shadow-custom bg-background p-5 flex flex-col justify-between gap-4 border border-border hover:border-primary transition-colors text-left cursor-pointer w-full"
    @click="emits('select')"
  >
    <div class="flex items-center gap-3 min-w-0 w-full">
      <div
        v-if="$slots.icon"
        class="flex items-center justify-center size-10 rounded-xl bg-surface-elevated shrink-0"
      >
        <slot name="icon" />
      </div>

      <div class="flex flex-col min-w-0">
        <h3
          :data-testId="titleTestId"
          class="text-xl font-semibold text-text-primary truncate"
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
      class="pt-3 border-t border-border flex items-center justify-between w-full gap-2"
    >
      <slot name="footer">
        <span
          v-if="footerMetric"
          :data-testId="footerMetricTestId"
          class="text-secondary font-semibold text-sm"
        >
          {{ footerMetric }}
        </span>
        <span
          v-if="actionLabel"
          class="text-primary font-bold text-sm ml-auto"
        >
          {{ actionLabel }}
        </span>
      </slot>
    </div>
  </button>
</template>
