<script setup lang="ts">
import { ref } from 'vue';

const search = ref('');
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

const snippet = `<PageHeader
  v-model="searchQuery"
  title="Treinos"
  subtitle="Gerencie os treinos disponíveis para seus alunos."
  :count="8"
  countLabel="Treinos"
  searchName="buscar-treino"
  searchLabel="Buscar treino"
  searchPlaceholder="Digite o nome do treino..."
>
  <template #actions>
    <Button size="sm">+ Novo treino</Button>
  </template>
</PageHeader>`;
</script>

<template>
  <section class="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-custom space-y-6">
    <div class="border-b border-border pb-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-text-primary">PageHeader</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/PageHeader
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Cabeçalho reutilizável para páginas de listagem com título, subtítulo, badge de contagem, campo de busca via
        <code class="font-mono text-xs text-text-primary">v-model</code> e slots
        <code class="font-mono text-xs text-text-primary">#actions</code>,
        <code class="font-mono text-xs text-text-primary">#badge</code> e
        <code class="font-mono text-xs text-text-primary">#filters</code>.
      </p>
    </div>

    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Cabeçalho com Busca e Ação
        </h3>
        <button
          type="button"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
          @click="copyCode(snippet, 'ph-1')"
        >
          {{ copiedSnippet === 'ph-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>{{ snippet }}</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl space-y-2">
        <PageHeader
          v-model="search"
          title="Treinos"
          subtitle="Gerencie os treinos disponíveis para seus alunos."
          :count="8"
          countLabel="Treinos"
          searchName="docs-buscar-treino"
          searchLabel="Buscar treino"
          searchPlaceholder="Digite o nome do treino..."
        >
          <template #actions>
            <Button size="sm">+ Novo treino</Button>
          </template>
        </PageHeader>
        <p
          v-if="search"
          class="text-xs text-text-secondary px-1"
        >
          Buscando por: <strong class="text-text-primary">{{ search }}</strong>
        </p>
      </div>
    </div>
  </section>
</template>
