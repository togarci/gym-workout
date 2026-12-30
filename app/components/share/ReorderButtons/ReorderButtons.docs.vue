<script setup lang="ts">
import { ref } from 'vue';

const items = ref(['Supino Reto', 'Crucifixo Inclinado', 'Tríceps Pulley']);
const copiedSnippet = ref<string | null>(null);

function moveItem(index: number, direction: -1 | 1) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= items.value.length) return;

  const updated = [...items.value];
  const current = updated[index];
  const target = updated[targetIndex];
  if (current === undefined || target === undefined) return;

  updated[index] = target;
  updated[targetIndex] = current;
  items.value = updated;
}

function copyCode(codeText: string, id: string) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(codeText);
    copiedSnippet.value = id;
    setTimeout(() => {
      copiedSnippet.value = null;
    }, 2000);
  }
}

const interactiveSnippet = `<ReorderButtons
  :canMoveUp="index > 0"
  :canMoveDown="index < items.length - 1"
  upAriaLabel="Mover exercício para cima"
  downAriaLabel="Mover exercício para baixo"
  @move-up="moveItem(index, -1)"
  @move-down="moveItem(index, 1)"
/>`;

const statesSnippet = `<!-- Primeiro item (subir desabilitado) -->
<ReorderButtons :canMoveUp="false" :canMoveDown="true" />

<!-- Último item (descer desabilitado) -->
<ReorderButtons :canMoveUp="true" :canMoveDown="false" />

<!-- Item único (ambos desabilitados) -->
<ReorderButtons :canMoveUp="false" :canMoveDown="false" />`;
</script>

<template>
  <section class="bg-surface border border-border rounded-2xl p-6 sm:p-8 space-y-6">
    <div class="border-b border-border pb-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-text-primary">ReorderButtons</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/ReorderButtons
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Par de botões (<code class="font-mono text-xs text-text-primary">↑</code> e
        <code class="font-mono text-xs text-text-primary">↓</code>) para reordenar itens em listas, com controle de
        limites via <code class="font-mono text-xs text-text-primary">canMoveUp</code> e
        <code class="font-mono text-xs text-text-primary">canMoveDown</code>, rótulos de acessibilidade e eventos
        <code class="font-mono text-xs text-text-primary">@move-up</code> /
        <code class="font-mono text-xs text-text-primary">@move-down</code>.
      </p>
    </div>

    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Lista Reordenável Interativa
        </h3>
        <button
          type="button"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
          @click="copyCode(interactiveSnippet, 'reorder-1')"
        >
          {{ copiedSnippet === 'reorder-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto border border-border leading-relaxed"><code>{{ interactiveSnippet }}</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl flex flex-col gap-2">
        <div
          v-for="(item, index) in items"
          :key="item"
          class="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface border border-border"
        >
          <div class="flex items-center gap-3 min-w-0">
            <span class="size-6 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-xs font-bold text-primary shrink-0">
              {{ index + 1 }}
            </span>
            <span class="text-sm font-medium text-text-primary truncate">{{ item }}</span>
          </div>

          <ReorderButtons
            :canMoveUp="index > 0"
            :canMoveDown="index < items.length - 1"
            upAriaLabel="Mover exercício para cima"
            downAriaLabel="Mover exercício para baixo"
            @move-up="moveItem(index, -1)"
            @move-down="moveItem(index, 1)"
          />
        </div>
      </div>
    </div>

    <div class="space-y-3 pt-4 border-t border-border">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Estados de Limite (Desabilitado)
        </h3>
        <button
          type="button"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
          @click="copyCode(statesSnippet, 'reorder-2')"
        >
          {{ copiedSnippet === 'reorder-2' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto border border-border leading-relaxed"><code>{{ statesSnippet }}</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl flex flex-wrap items-center gap-6">
        <div class="flex items-center gap-2">
          <span class="text-xs text-text-secondary">Topo:</span>
          <ReorderButtons
            :canMoveUp="false"
            :canMoveDown="true"
          />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-text-secondary">Meio:</span>
          <ReorderButtons
            :canMoveUp="true"
            :canMoveDown="true"
          />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-text-secondary">Fim:</span>
          <ReorderButtons
            :canMoveUp="true"
            :canMoveDown="false"
          />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-text-secondary">Único:</span>
          <ReorderButtons
            :canMoveUp="false"
            :canMoveDown="false"
          />
        </div>
      </div>
    </div>
  </section>
</template>
