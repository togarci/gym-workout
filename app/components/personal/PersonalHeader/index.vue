<script lang="ts" setup>
defineProps<{
  userName: string;
  studentsCount: number;
}>();

const emits = defineEmits<{
  (e: 'addStudent'): void;
}>();

const searchQuery = defineModel<string>({ default: '' });
</script>

<template>
  <section class="bg-surface p-6 rounded-2xl shadow-custom border border-border flex flex-col gap-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-text-primary font-semibold text-3xl text-wrap line-clamp-1">Olá, {{ userName }} 🏋️‍♂️</h1>
        <p class="text-text-secondary text-base">Gerencie os alunos e acompanhe os treinos vinculados ao seu perfil.</p>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          aria-label="Novo aluno"
          data-testId="open-new-student-modal"
          class="rounded-2xl flex gap-0.5 items-center cursor-pointer bg-primary hover:bg-primary-hover transition-colors px-4 py-3 text-background font-bold text-xl"
          @click="emits('addStudent')"
        >
          + <UsersSVG className="size-5 fill-background" />
        </button>

        <div class="bg-surface-elevated border border-border px-4 py-2.5 rounded-2xl flex flex-col items-center">
          <span class="text-secondary font-bold text-lg">{{ studentsCount }}</span>
          <span class="text-text-secondary text-xs font-semibold">Alunos</span>
        </div>
      </div>
    </div>

    <Input
      v-model="searchQuery"
      name="buscar-aluno"
      label="Buscar aluno"
      placeholder="Digite o nome, usuário ou e-mail do aluno..."
    />
  </section>
</template>
