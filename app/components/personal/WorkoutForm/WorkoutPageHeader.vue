<script lang="ts" setup>
withDefaults(
  defineProps<{
    title: string;
    subtitle: string;
    backLabel?: string;
    testId?: string;
    showDelete?: boolean;
    workoutName?: string | null;
    deleteDisabled?: boolean;
  }>(),
  {
    backLabel: 'Voltar para treinos',
    testId: 'workout-page-header',
    showDelete: false,
    workoutName: null,
    deleteDisabled: false,
  }
);

const emits = defineEmits<{
  (e: 'back'): void;
  (e: 'delete'): void;
}>();
</script>

<template>
  <section
    :data-testId="testId"
    class="glass-surface px-4 py-5 sm:p-6 rounded-[28px] flex flex-col gap-4"
  >
    <button
      type="button"
      data-testId="back-to-workouts-link"
      class="inline-flex bg-primary hover:bg-primary-hover glass-primary-sheen items-center gap-2 text-xs font-semibold text-background px-3.5 py-2 rounded-full transition-all duration-200 active:scale-95 w-fit cursor-pointer"
      @click="emits('back')"
    >
      <ArrowLeft className="size-4 fill-current" />
      {{ backLabel }}
    </button>

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex flex-col gap-1 min-w-0">
        <h1 class="text-text-primary font-semibold text-3xl text-wrap line-clamp-1">
          {{ title }}
        </h1>
        <p class="text-text-secondary text-base">
          {{ subtitle }}
        </p>
      </div>

      <slot name="actions">
        <DeleteButton
          v-if="showDelete"
          testId="delete-workout-button"
          ariaLabel="Excluir treino"
          size="md"
          confirmTitle="Excluir Treino"
          :disabled="deleteDisabled"
          @confirm="emits('delete')"
        >
          <template #confirm-content>
            <p class="text-base text-text-primary leading-relaxed">
              Deseja realmente excluir o treino
              <strong class="font-semibold text-primary">{{ workoutName }}</strong
              >?
            </p>
            <span class="text-xs text-text-secondary"> Esta ação removerá o treino permanentemente. </span>
          </template>
        </DeleteButton>
      </slot>
    </div>
  </section>
</template>
