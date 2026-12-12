<script lang="ts" setup>
defineProps<{
  workout: {
    id: number;
    name: string;
    description?: string | null;
  };
  isSelected: boolean;
}>();

const emits = defineEmits<{
  (e: 'toggle', workoutId: number): void;
}>();
</script>

<template>
  <div
    data-testId="selectable-workout-item"
    @click="emits('toggle', workout.id)"
    class="flex flex-col px-5 py-4 bg-background rounded-2xl gap-2 shadow-custom cursor-pointer border transition-colors"
    :class="isSelected ? 'border-secondary' : 'border-border hover:border-primary/50'"
  >
    <div class="flex items-center justify-between w-full gap-3">
      <span
        data-testId="selectable-workout-name"
        class="line-clamp-1 font-semibold text-lg text-text-primary"
      >
        {{ workout.name }}
      </span>

      <Checkbox
        :modelValue="isSelected"
        class="pointer-events-none shrink-0"
      />
    </div>

    <span
      v-if="workout.description"
      class="text-text-secondary text-sm line-clamp-2"
    >
      {{ workout.description }}
    </span>
  </div>
</template>
