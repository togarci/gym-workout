<script setup lang="ts">
import { ref } from 'vue';

const options = [
  { label: 'Peito', value: 'chest' },
  { label: 'Costas', value: 'back' },
  { label: 'Pernas', value: 'legs' },
  { label: 'Ombros (indisponível)', value: 'shoulders', disabled: true },
];

const selectDemo = ref<string | number | null>(null);
const selectDemoError = ref<string | number | null>(null);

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
        <h2 class="text-xl font-bold text-text-primary">Select</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/Select
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Campo de seleção com lista customizada, suporte a label, placeholder, estado de erro, opções desabilitadas e <code class="font-mono text-xs text-text-primary">v-model</code>.
      </p>
    </div>

    <!-- Exemplo 1: Select Padrão -->
    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Select Padrão
        </h3>
        <button
          type="button"
          @click="copyCode(`<Select\n  v-model=&quot;muscleGroup&quot;\n  label=&quot;Grupo muscular&quot;\n  name=&quot;muscleGroup&quot;\n  placeholder=&quot;Selecione um grupo&quot;\n  :options=&quot;options&quot;\n/>`, 'sel-1')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'sel-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;Select
  v-model="muscleGroup"
  label="Grupo muscular"
  name="muscleGroup"
  placeholder="Selecione um grupo"
  :options="options"
/&gt;</code></pre>

      <div class="p-4 bg-surface-elevated/40 border border-border rounded-xl space-y-2">
        <div class="text-xs text-text-secondary font-semibold mb-1">Visualização:</div>
        <Select
          v-model="selectDemo"
          label="Grupo muscular"
          name="muscleGroup"
          placeholder="Selecione um grupo"
          :options="options"
        />
        <p class="text-xs text-text-secondary pt-1">
          Valor no v-model: <strong class="text-secondary font-mono">{{ selectDemo ?? '(vazio)' }}</strong>
        </p>
      </div>
    </div>

    <!-- Exemplo 2: Com erro -->
    <div class="space-y-3 pt-4 border-t border-border">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Select com Mensagem de Erro
        </h3>
        <button
          type="button"
          @click="copyCode(`<Select\n  v-model=&quot;muscleGroup&quot;\n  label=&quot;Grupo muscular&quot;\n  placeholder=&quot;Selecione um grupo&quot;\n  :options=&quot;options&quot;\n  error=&quot;Selecione um grupo muscular&quot;\n/>`, 'sel-2')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'sel-2' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;Select
  v-model="muscleGroup"
  label="Grupo muscular"
  placeholder="Selecione um grupo"
  :options="options"
  error="Selecione um grupo muscular"
/&gt;</code></pre>

      <div class="p-4 bg-surface-elevated/40 border border-border rounded-xl space-y-2">
        <div class="text-xs text-text-secondary font-semibold mb-1">Visualização:</div>
        <Select
          v-model="selectDemoError"
          label="Grupo muscular"
          name="muscleGroupError"
          placeholder="Selecione um grupo"
          :options="options"
          error="Selecione um grupo muscular"
        />
      </div>
    </div>

    <!-- Exemplo 3: Desabilitado -->
    <div class="space-y-3 pt-4 border-t border-border">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Select Desabilitado
        </h3>
        <button
          type="button"
          @click="copyCode(`<Select\n  label=&quot;Grupo muscular&quot;\n  placeholder=&quot;Indisponível&quot;\n  :options=&quot;options&quot;\n  disabled\n/>`, 'sel-3')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'sel-3' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;Select
  label="Grupo muscular"
  placeholder="Indisponível"
  :options="options"
  disabled
/&gt;</code></pre>

      <div class="p-4 bg-surface-elevated/40 border border-border rounded-xl space-y-2">
        <div class="text-xs text-text-secondary font-semibold mb-1">Visualização:</div>
        <Select
          label="Grupo muscular"
          name="muscleGroupDisabled"
          placeholder="Indisponível"
          :options="options"
          disabled
        />
      </div>
    </div>
  </section>
</template>
