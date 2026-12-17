<script lang="ts" setup>
withDefaults(
  defineProps<{
    title: string;
    description?: string;
    actionLabel?: string;
    testId?: string;
    actionTestId?: string;
  }>(),
  {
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
    class="flex-1 flex flex-col items-center justify-center text-center py-12 gap-4"
  >
    <slot name="icon" />

    <p class="text-text-primary font-semibold text-xl">
      {{ title }}
    </p>

    <span
      v-if="description"
      class="text-text-secondary text-base"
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
