<script setup lang="ts">
import { ref } from 'vue';

const actionMessage = ref('');
const copiedSnippet = ref<string | null>(null);

function copyCode(codeText: string, id: string) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(codeText);
    copiedSnippet.value = id;
    setTimeout(() => {
      copiedSnippet.value = null;
    }, 2000);
  }
}

const basicSnippet = `<EmptyState
  title="Nenhum treino encontrado"
  description='Não encontramos resultados para "Peito".'
  actionLabel="Limpar busca"
  @action="clearSearch"
/>`;

const compactSnippet = `<EmptyState
  variant="compact"
  title="Nenhum exercício adicionado a este treino."
/>`;
</script>

<template>
  <section class="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-custom space-y-6">
    <div class="border-b border-border pb-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-text-primary">EmptyState</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/EmptyState
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Estado vazio padronizado para listas, modais e buscas sem resultados, com variantes
        <code class="font-mono text-xs text-text-primary">default</code> e
        <code class="font-mono text-xs text-text-primary">compact</code>, título, descrição opcional, slot
        <code class="font-mono text-xs text-text-primary">#icon</code> e botão de ação configurável via
        <code class="font-mono text-xs text-text-primary">actionLabel</code> ou slot
        <code class="font-mono text-xs text-text-primary">#action</code>.
      </p>
    </div>

    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Estado Vazio com Ação
        </h3>
        <button
          type="button"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
          @click="copyCode(basicSnippet, 'empty-1')"
        >
          {{ copiedSnippet === 'empty-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>{{ basicSnippet }}</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl">
        <EmptyState
          title="Nenhum treino encontrado"
          description='Não encontramos resultados para "Peito".'
          actionLabel="Limpar busca"
          @action="actionMessage = 'Ação acionada!'"
        />
        <p
          v-if="actionMessage"
          class="text-center text-xs text-primary font-semibold pb-2"
        >
          {{ actionMessage }}
        </p>
      </div>
    </div>

    <div class="space-y-3 pt-4 border-t border-border">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Variante Compacta (Modais e Listas Internas)
        </h3>
        <button
          type="button"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
          @click="copyCode(compactSnippet, 'empty-2')"
        >
          {{ copiedSnippet === 'empty-2' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>{{ compactSnippet }}</code></pre>

      <div class="p-4 bg-surface-elevated/40 border border-border rounded-xl">
        <EmptyState
          variant="compact"
          title="Nenhum exercício adicionado a este treino."
        />
      </div>
    </div>
  </section>
</template>
