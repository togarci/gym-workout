<script setup lang="ts">
import { ref } from 'vue';

interface DemoItem {
  id: number;
  name: string;
  subtitle: string;
  countLabel: string;
}

const isLoading = ref(false);
const showEmpty = ref(false);
const copiedSnippet = ref<string | null>(null);

const demoItems: DemoItem[] = [
  { id: 1, name: 'Treino A - Peito', subtitle: 'Hipertrofia', countLabel: '6 exercícios' },
  { id: 2, name: 'Treino B - Costas', subtitle: 'Força', countLabel: '5 exercícios' },
];

function copyCode(codeText: string, id: string) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(codeText);
    copiedSnippet.value = id;
    setTimeout(() => {
      copiedSnippet.value = null;
    }, 2000);
  }
}

const snippet = `<ListSection
  title="Treinos"
  :items="filteredWorkouts"
  :totalCount="workouts.length"
  itemLabel="treinos"
  :isLoading="isLoading"
  emptyTitle="Nenhum treino encontrado"
  :emptyActionLabel="searchQuery ? 'Limpar busca' : undefined"
  @clearSearch="clearSearch"
>
  <template #default="{ item }">
    <EntityCard
      :title="item.name"
      :subtitle="item.subtitle"
      :footerMetric="item.countLabel"
      actionLabel="Ver detalhes →"
    />
  </template>
</ListSection>`;
</script>

<template>
  <section class="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-custom space-y-6">
    <div class="border-b border-border pb-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-text-primary">ListSection</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/ListSection
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Seção genérica de listagem com cabeçalho, contador dinâmico, estado de carregamento com skeletons e estado vazio
        integrado via <code class="font-mono text-xs text-text-primary">EmptyState</code>.
      </p>
    </div>

    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo Interativo
        </h3>
        <button
          type="button"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
          @click="copyCode(snippet, 'ls-1')"
        >
          {{ copiedSnippet === 'ls-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>{{ snippet }}</code></pre>

      <div class="flex flex-wrap gap-2">
        <Button
          size="sm"
          :variant="isLoading ? 'primary' : 'secondary'"
          @click="isLoading = !isLoading"
        >
          {{ isLoading ? 'Desativar loading' : 'Simular loading' }}
        </Button>
        <Button
          size="sm"
          :variant="showEmpty ? 'primary' : 'secondary'"
          @click="showEmpty = !showEmpty"
        >
          {{ showEmpty ? 'Mostrar itens' : 'Simular vazio' }}
        </Button>
      </div>

      <ListSection
        title="Treinos"
        :items="showEmpty ? [] : demoItems"
        :totalCount="demoItems.length"
        itemLabel="treinos"
        :isLoading="isLoading"
        :skeletonCount="2"
        emptyTitle="Nenhum treino encontrado"
        emptyDescription="Tente ajustar os termos da busca."
        emptyActionLabel="Limpar busca"
        @clearSearch="showEmpty = false"
      >
        <template #default="{ item }">
          <EntityCard
            :title="item.name"
            :subtitle="item.subtitle"
            :footerMetric="item.countLabel"
            actionLabel="Ver detalhes →"
          >
            <template #icon>
              <FitSVG className="size-6 fill-primary" />
            </template>
          </EntityCard>
        </template>
      </ListSection>
    </div>
  </section>
</template>
