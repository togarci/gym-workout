<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{
  error: NuxtError;
}>();

const statusCode = computed(() => props.error?.statusCode || 500);
const isNotFound = computed(() => statusCode.value === 404);

function handleBack() {
  clearError({ redirect: '/auth/signIn' });
}
</script>

<template>
  <main class="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:px-6 text-center text-text-primary">
    <ThemeToggle />

    <div
      class="glass-floating rounded-[32px] w-full max-w-md px-5 py-8 sm:px-8 sm:py-10 flex flex-col items-center gap-6"
    >
      <span
        class="text-6xl font-bold tracking-tight tabular-nums text-primary drop-shadow-[var(--glass-primary-text-glow)]"
        >{{ statusCode }}</span
      >
      <div class="flex flex-col gap-2">
        <h1 class="text-2xl font-semibold tracking-tight">
          {{ isNotFound ? 'Página não encontrada' : 'Ocorreu um erro inesperado' }}
        </h1>
        <p class="text-sm text-text-secondary leading-relaxed">
          {{
            error?.statusMessage ||
            (isNotFound
              ? 'O conteúdo que você tentou acessar não existe ou foi movido.'
              : 'Tente novamente em alguns instantes.')
          }}
        </p>
      </div>
      <Button
        isFull
        @click="handleBack"
        >Voltar ao início</Button
      >
    </div>
  </main>
</template>
