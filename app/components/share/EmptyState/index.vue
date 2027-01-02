<script lang="ts" setup>
withDefaults(
  defineProps<{
    title: string;
    description?: string;
    actionLabel?: string;
    variant?: 'default' | 'compact';
    testId?: string;
    actionTestId?: string;
  }>(),
  {
    variant: 'default',
    testId: 'empty-state',
    actionTestId: 'empty-state-action',
  }
);

const emits = defineEmits<{
  (e: 'action'): void;
}>();
</script>

<template>
  <div
    :data-testId="testId"
    :class="
      variant === 'compact'
        ? 'p-6 rounded-[20px] border border-border glass-well flex flex-col items-center justify-center text-center gap-2'
        : 'flex-1 flex flex-col items-center justify-center text-center py-12 gap-4'
    "
  >
    <slot name="icon" />

    <p
      :class="
        variant === 'compact'
          ? 'text-text-secondary text-sm italic'
          : 'text-text-primary font-semibold text-xl'
      "
    >
      {{ title }}
    </p>

    <span
      v-if="description"
      :class="
        variant === 'compact'
          ? 'text-text-secondary text-xs'
          : 'text-text-secondary text-base'
      "
    >
      {{ description }}
    </span>

    <slot name="action">
      <Button
        v-if="actionLabel"
        variant="secondary"
        size="sm"
        :data-testId="actionTestId"
        @click="emits('action')"
      >
        {{ actionLabel }}
      </Button>
    </slot>
  </div>
</template>
