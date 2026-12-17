<script setup lang="ts">
import { ref } from 'vue';

const selectedMessage = ref('');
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

const snippet = `<EntityCard
  title="Treino A - Peito e Tríceps"
  subtitle="Nível intermediário"
  footerMetric="Exercícios: 6"
  actionLabel="Ver treino →"
  @select="handleSelect"
>
  <template #icon>
    <FitSVG className="size-6 fill-primary" />
  </template>
  <span class="text-text-secondary text-sm">Foco em hipertrofia de membros superiores.</span>
</EntityCard>`;
</script>

<template>
  <section class="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-custom space-y-6">
    <div class="border-b border-border pb-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-text-primary">EntityCard &amp; Skeleton</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/EntityCard
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Card base clicável para entidades de listagem (alunos, treinos, exercícios) com ícone, cabeçalho, conteúdo livre
        via slot padrão e rodapé padronizado. Acompanha o componente
        <code class="font-mono text-xs text-text-primary">EntityCardSkeleton</code>.
      </p>
    </div>

    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Card e Skeleton
        </h3>
        <button
          type="button"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
          @click="copyCode(snippet, 'ec-1')"
        >
          {{ copiedSnippet === 'ec-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>{{ snippet }}</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
        <EntityCard
          title="Treino A - Peito e Tríceps"
          subtitle="Nível intermediário"
          footerMetric="Exercícios: 6"
          actionLabel="Ver treino →"
          @select="selectedMessage = 'Card selecionado!'"
        >
          <template #icon>
            <FitSVG className="size-6 fill-primary" />
          </template>
          <span class="text-text-secondary text-sm">Foco em hipertrofia de membros superiores.</span>
        </EntityCard>

        <EntityCardSkeleton />
      </div>

      <p
        v-if="selectedMessage"
        class="text-xs text-primary font-semibold px-1"
      >
        {{ selectedMessage }}
      </p>
    </div>
  </section>
</template>
