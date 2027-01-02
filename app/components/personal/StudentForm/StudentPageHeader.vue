<script lang="ts" setup>
withDefaults(
  defineProps<{
    title: string;
    subtitle: string;
    backLabel?: string;
    testId?: string;
    showDelete?: boolean;
    studentName?: string | null;
    deleteDisabled?: boolean;
  }>(),
  {
    backLabel: 'Voltar para alunos',
    testId: 'student-page-header',
    showDelete: false,
    studentName: null,
    deleteDisabled: false,
  }
);

const emits = defineEmits<{
  back: [];
  delete: [];
}>();
</script>

<template>
  <section
    :data-testId="testId"
    class="glass-surface px-4 py-5 sm:p-6 rounded-[28px] flex flex-col gap-4"
  >
    <button
      type="button"
      data-testId="back-to-students-link"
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
          testId="delete-student-button"
          ariaLabel="Excluir aluno"
          size="md"
          confirmTitle="Excluir Aluno"
          :disabled="deleteDisabled"
          @confirm="emits('delete')"
        >
          <template #confirm-content>
            <p class="text-base text-text-primary leading-relaxed">
              Deseja realmente excluir o aluno
              <strong class="font-semibold text-primary">{{ studentName }}</strong
              >?
            </p>
            <span class="text-xs text-text-secondary">
              Esta ação removerá a conta do aluno e todos os treinos vinculados permanentemente.
            </span>
          </template>
        </DeleteButton>
      </slot>
    </div>
  </section>
</template>
