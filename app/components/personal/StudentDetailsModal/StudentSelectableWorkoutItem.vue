<script lang="ts" setup>
const props = defineProps<{
  workout: {
    id: number;
    name: string;
    description?: string | null;
  };
  isSelected: boolean;
  isDisabled?: boolean;
}>();

const emits = defineEmits<{
  (e: 'toggle', workoutId: number): void;
}>();

function handleToggle() {
  if (props.isDisabled) return;
  emits('toggle', props.workout.id);
}
</script>

<template>
  <div
    data-testId="selectable-workout-item"
    @click="handleToggle"
    class="flex flex-col px-5 py-4 bg-background rounded-2xl gap-2 shadow-custom border transition-colors"
    :class="{
      'border-secondary cursor-pointer': isSelected,
      'border-border cursor-pointer hover:border-primary/50': !isDisabled && !isSelected,
      'cursor-not-allowed border-border': isDisabled,
    }"
  >
    <div class="flex items-center justify-between w-full gap-3">
      <span
        data-testId="selectable-workout-name"
        class="line-clamp-1 font-semibold text-lg"
        :class="isDisabled ? 'text-text-secondary/40' : 'text-text-primary'"
      >
        {{ workout.name }}
      </span>

      <Checkbox
        :modelValue="isSelected || isDisabled"
        :disabled="isDisabled"
        class="pointer-events-none shrink-0"
      />
    </div>

    <span
      v-if="workout.description"
      class="text-sm text-text-primary line-clamp-2"
    >
      {{ workout.description }}
    </span>
  </div>
</template>
