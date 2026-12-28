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
  <main class="min-h-screen w-full flex flex-col items-center justify-center px-6 text-center bg-background text-text-primary gap-6">
    <span class="text-6xl font-bold text-primary">{{ statusCode }}</span>
    <div class="flex flex-col gap-2 max-w-md">
      <h1 class="text-2xl font-bold">
        {{ isNotFound ? 'Página não encontrada' : 'Ocorreu um erro inesperado' }}
      </h1>
      <p class="text-text-secondary">
        {{
          error?.statusMessage ||
          (isNotFound
            ? 'O conteúdo que você tentou acessar não existe ou foi movido.'
            : 'Tente novamente em alguns instantes.')
        }}
      </p>
    </div>
    <Button @click="handleBack">Voltar ao início</Button>
  </main>
</template>
