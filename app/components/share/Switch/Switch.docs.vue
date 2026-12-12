<script setup lang="ts">
import { ref } from 'vue';

const isSwitchOn1 = ref(false);
const isSwitchOn2 = ref(true);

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
        <h2 class="text-xl font-bold text-text-primary">Switch</h2>
        <span class="text-xs font-semibold px-2.5 py-1 bg-surface-elevated text-text-secondary rounded-lg font-mono">
          share/Switch
        </span>
      </div>
      <p class="text-sm text-text-secondary mt-1">
        Interruptor liga/desliga com transição suave via <code class="font-mono text-xs text-text-primary">v-model</code>. Suporta a prop <code class="font-mono text-xs text-text-primary">disabled</code>.
      </p>
    </div>

    <!-- Exemplo 1: Switch Padrão -->
    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Switch Padrão
        </h3>
        <button
          type="button"
          @click="copyCode(`<Switch v-model=&quot;isOn&quot; />`, 'sw-1')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'sw-1' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;Switch v-model="isOn" /&gt;</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl flex items-center gap-4">
        <Switch v-model="isSwitchOn1" />
        <span class="text-sm font-medium text-text-secondary">
          Status atual: <strong class="font-mono text-text-primary">{{ isSwitchOn1 ? 'Ligado (true)' : 'Desligado (false)' }}</strong>
        </span>
      </div>
    </div>

    <!-- Exemplo 2: Switch com Rótulo e Desabilitado -->
    <div class="space-y-3 pt-4 border-t border-border">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-text-primary uppercase tracking-wider">
          Exemplo: Com Rótulo e Desabilitado
        </h3>
        <button
          type="button"
          @click="copyCode(`<div class=&quot;flex items-center gap-3&quot;>\n  <Switch v-model=&quot;isOn&quot; />\n  <span>Notificações</span>\n</div>\n<Switch :modelValue=&quot;true&quot; disabled />`, 'sw-2')"
          class="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
        >
          {{ copiedSnippet === 'sw-2' ? '✓ Copiado!' : 'Copiar código' }}
        </button>
      </div>

      <pre class="bg-background text-text-primary p-4 rounded-xl text-sm font-mono overflow-x-auto shadow-inner border border-border leading-relaxed"><code>&lt;div class="flex items-center gap-3"&gt;
  &lt;Switch v-model="isOn" /&gt;
  &lt;span&gt;Notificações&lt;/span&gt;
&lt;/div&gt;
&lt;Switch :modelValue="true" disabled /&gt;</code></pre>

      <div class="p-4 bg-background border border-border rounded-xl space-y-3">
        <div class="flex items-center gap-3 py-2 px-3 bg-surface rounded-xl shadow-xs border border-border max-w-sm">
          <Switch v-model="isSwitchOn2" />
          <span class="text-base font-medium text-text-primary">Notificações</span>
        </div>
        <div class="flex items-center gap-3 py-2 px-3 bg-surface rounded-xl shadow-xs border border-border max-w-sm">
          <Switch :modelValue="true" disabled />
          <span class="text-base font-medium text-text-secondary">Desabilitado</span>
        </div>
      </div>
    </div>
  </section>
</template>
