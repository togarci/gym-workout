<script setup lang="ts">
import { ref } from 'vue';

const isCheckboxChecked1 = ref(false);
const isCheckboxChecked2 = ref(true);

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
</script>

<template>
  <section class="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-custom space-y-6">
    <div class="border-b border-border pb-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-text-primary">Checkbox</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/Checkbox
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Componente de seleção estilo circular com transição de estado e ícone de check integrado via <code class="font-mono text-xs text-text-primary">v-model</code>. Suporta a prop <code class="font-mono text-xs text-text-primary">disabled</code>.
      </p>
    </div>

    <!-- Exemplo 1: Checkbox Padrão -->
    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Checkbox Padrão
        </h3>
        <button
          type="button"
          @click="copyCode(`<Checkbox v-model=&quot;isChecked&quot; />`, 'chk-1')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'chk-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;Checkbox v-model="isChecked" /&gt;</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl flex items-center gap-4">
        <Checkbox v-model="isCheckboxChecked1" />
        <span class="text-sm font-medium text-text-secondary">
          Status atual: <strong class="font-mono text-text-primary">{{ isCheckboxChecked1 ? 'Marcado (true)' : 'Desmarcado (false)' }}</strong> (clique no círculo para alternar)
        </span>
      </div>
    </div>

    <!-- Exemplo 2: Checkbox com Rótulo/Container -->
    <div class="space-y-3 pt-4 border-t border-border">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Checkbox com Rótulo Clicável
        </h3>
        <button
          type="button"
          @click="copyCode(`<div class=&quot;flex items-center gap-3 cursor-pointer&quot; @click=&quot;isChecked = !isChecked&quot;>\n  <Checkbox :modelValue=&quot;isChecked&quot; />\n  <span>Concluir série do exercício</span>\n</div>`, 'chk-2')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'chk-2' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;div class="flex items-center gap-3 cursor-pointer" @click="isChecked = !isChecked"&gt;
  &lt;Checkbox :modelValue="isChecked" /&gt;
  &lt;span&gt;Concluir série do exercício&lt;/span&gt;
&lt;/div&gt;</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl">
        <div
          class="flex items-center gap-3 cursor-pointer select-none py-2 px-3 bg-surface rounded-xl shadow-xs border border-border max-w-sm"
          @click="isCheckboxChecked2 = !isCheckboxChecked2"
        >
          <Checkbox :modelValue="isCheckboxChecked2" />
          <span class="text-base font-medium text-text-primary">Concluir série do exercício</span>
        </div>
      </div>
    </div>

    <!-- Exemplo 3: Desabilitado -->
    <div class="space-y-3 pt-4 border-t border-border">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Desabilitado
        </h3>
        <button
          type="button"
          @click="copyCode(`<Checkbox :modelValue=&quot;false&quot; disabled />\n<Checkbox :modelValue=&quot;true&quot; disabled />`, 'chk-3')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'chk-3' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;Checkbox :modelValue="false" disabled /&gt;
&lt;Checkbox :modelValue="true" disabled /&gt;</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl space-y-3">
        <div class="flex items-center gap-3 py-2 px-3 bg-surface rounded-xl shadow-xs border border-border max-w-sm">
          <Checkbox :modelValue="false" disabled />
          <span class="text-base font-medium text-text-secondary">Desmarcado e desabilitado</span>
        </div>
        <div class="flex items-center gap-3 py-2 px-3 bg-surface rounded-xl shadow-xs border border-border max-w-sm">
          <Checkbox :modelValue="true" disabled />
          <span class="text-base font-medium text-text-secondary">Marcado e desabilitado</span>
        </div>
      </div>
    </div>
  </section>
</template>
