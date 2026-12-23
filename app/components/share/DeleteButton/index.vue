<script lang="ts" setup>
withDefaults(
  defineProps<{
    disabled?: boolean;
    ariaLabel?: string;
    testId?: string;
    size?: 'sm' | 'md';
  }>(),
  {
    disabled: false,
    ariaLabel: 'Excluir',
    testId: 'delete-button',
    size: 'sm',
  }
);

const emits = defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();
</script>

<template>
  <Button
    type="button"
    variant="danger"
    :size="size"
    :data-testId="testId"
    :aria-label="ariaLabel"
    class="shrink-0 cursor-pointer flex items-center gap-1.5 text-xs"
    :disabled="disabled"
    @click="emits('click', $event)"
  >
    <TrashSVG className="size-4 fill-current" />
  </Button>
</template>
