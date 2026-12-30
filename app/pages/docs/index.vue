<script setup lang="ts">
if (!import.meta.dev) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found' });
}

import { computed, markRaw, onBeforeUnmount, onMounted, ref } from 'vue';
import ButtonDocs from '~/components/share/Button/Button.docs.vue';
import InputDocs from '~/components/share/Input/Input.docs.vue';
import CheckboxDocs from '~/components/share/Checkbox/Checkbox.docs.vue';
import SwitchDocs from '~/components/share/Switch/Switch.docs.vue';
import SelectDocs from '~/components/share/Select/Select.docs.vue';
import ModalDocs from '~/components/share/modal/modal.docs.vue';
import PageHeaderDocs from '~/components/share/PageHeader/PageHeader.docs.vue';
import ListSectionDocs from '~/components/share/ListSection/ListSection.docs.vue';
import EntityCardDocs from '~/components/share/EntityCard/EntityCard.docs.vue';
import EmptyStateDocs from '~/components/share/EmptyState/EmptyState.docs.vue';
import ReorderButtonsDocs from '~/components/share/ReorderButtons/ReorderButtons.docs.vue';
import SVGDocs from '~/components/share/SVG/SVG.docs.vue';

const searchQuery = ref('');

const docSections = [
  {
    id: 'button',
    name: 'Button',
    path: 'share/Button',
    keywords: ['botão', 'cta', 'primary', 'secondary', 'danger', 'disabled', 'size'],
    component: markRaw(ButtonDocs),
  },
  {
    id: 'input',
    name: 'Input',
    path: 'share/Input',
    keywords: ['campo', 'texto', 'senha', 'password', 'formulário', 'erro', 'label'],
    component: markRaw(InputDocs),
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    path: 'share/Checkbox',
    keywords: ['seleção', 'check', 'marcar', 'circular'],
    component: markRaw(CheckboxDocs),
  },
  {
    id: 'switch',
    name: 'Switch',
    path: 'share/Switch',
    keywords: ['toggle', 'interruptor', 'ligar', 'desligar', 'notificações'],
    component: markRaw(SwitchDocs),
  },
  {
    id: 'select',
    name: 'Select',
    path: 'share/Select',
    keywords: ['dropdown', 'lista', 'opções', 'combobox', 'selecionar'],
    component: markRaw(SelectDocs),
  },
  {
    id: 'modal',
    name: 'Modal',
    path: 'share/modal',
    keywords: ['diálogo', 'dialog', 'popup', 'confirmação', 'useConfirm', 'backdrop'],
    component: markRaw(ModalDocs),
  },
  {
    id: 'page-header',
    name: 'PageHeader',
    path: 'share/PageHeader',
    keywords: ['cabeçalho', 'header', 'busca', 'contador', 'título', 'filtros'],
    component: markRaw(PageHeaderDocs),
  },
  {
    id: 'list-section',
    name: 'ListSection',
    path: 'share/ListSection',
    keywords: ['lista', 'grid', 'loading', 'skeleton', 'vazio', 'seção', 'listagem'],
    component: markRaw(ListSectionDocs),
  },
  {
    id: 'entity-card',
    name: 'EntityCard',
    path: 'share/EntityCard',
    keywords: ['card', 'cartão', 'skeleton', 'entidade', 'aluno', 'treino', 'exercício'],
    component: markRaw(EntityCardDocs),
  },
  {
    id: 'empty-state',
    name: 'EmptyState',
    path: 'share/EmptyState',
    keywords: ['vazio', 'empty', 'sem resultados', 'limpar busca'],
    component: markRaw(EmptyStateDocs),
  },
  {
    id: 'reorder-buttons',
    name: 'ReorderButtons',
    path: 'share/ReorderButtons',
    keywords: ['reordenar', 'ordem', 'subir', 'descer', 'mover', 'setas', 'lista'],
    component: markRaw(ReorderButtonsDocs),
  },
  {
    id: 'svg',
    name: 'Ícones (SVGs)',
    path: 'share/SVG',
    keywords: [
      'icon',
      'ícone',
      'vetor',
      'ArrowLeft',
      'FitSVG',
      'EyeSVG',
      'CloseEye',
      'InfoSVG',
      'CloseSVG',
      'CheckboxSVG',
    ],
    component: markRaw(SVGDocs),
  },
];

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const filteredSections = computed(() => {
  const query = normalizeText(searchQuery.value.trim());
  if (!query) return docSections;

  return docSections.filter((section) => {
    const searchable = normalizeText([section.name, section.path, ...section.keywords].join(' '));
    return searchable.includes(query);
  });
});

const showBackToTop = ref(false);

function handleScroll() {
  showBackToTop.value = window.scrollY > 300;
}

function backToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

onMounted(() => {
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <div class="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
    <button
      type="button"
      aria-label="Voltar ao topo"
      title="Voltar ao topo"
      class="fixed bottom-6 right-6 z-40 flex items-center justify-center p-3 rounded-full bg-primary hover:bg-primary-hover text-background cursor-pointer transition-all duration-200 hover:scale-110"
      :class="showBackToTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'"
      @click="backToTop"
    >
      <ArrowLeft className="size-5 fill-background rotate-90" />
    </button>

    <div class="max-w-4xl mx-auto space-y-10">

      <!-- Header -->
      <header
        class="bg-surface rounded-2xl p-6 sm:p-8 border border-border border-l-4 border-l-primary space-y-6"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2.5 mb-1">
              <FitSVG className="size-7 fill-primary" />
              <h1 class="text-2xl sm:text-3xl font-bold text-text-primary">Documentação de Componentes</h1>
            </div>
            <p class="text-text-secondary text-sm sm:text-base mt-1">
              Catálogo visual e guia de uso dos componentes compartilhados (<code
                class="bg-surface-elevated px-1.5 py-0.5 rounded text-xs font-mono text-text-primary"
                >app/components/share</code
              >).
            </p>
          </div>
          <span
            class="inline-flex self-start items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20"
          >
            UI Kit • Gym Workout
          </span>
        </div>

        <div class="space-y-2">
          <Input
            v-model="searchQuery"
            name="buscar-componente"
            placeholder="Buscar componente por nome, caminho ou recurso (ex: Button, dropdown, senha, SVG)..."
          />
          <div
            v-if="searchQuery.trim()"
            class="flex items-center justify-between px-1 text-xs text-text-secondary"
          >
            <span>
              Exibindo <strong class="text-text-primary">{{ filteredSections.length }}</strong> de
              {{ docSections.length }} componentes
            </span>
            <button
              type="button"
              class="text-primary hover:underline cursor-pointer font-semibold"
              @click="searchQuery = ''"
            >
              Limpar busca
            </button>
          </div>
        </div>
      </header>

      <!-- Lista de Componentes -->
      <template v-if="filteredSections.length > 0">
        <component
          :is="section.component"
          v-for="section in filteredSections"
          :key="section.id"
        />
      </template>

      <!-- Estado Vazio -->
      <section
        v-else
        class="bg-surface border border-border rounded-2xl px-6"
      >
        <EmptyState
          title="Nenhum componente encontrado"
          :description="`Não encontramos resultados para &quot;${searchQuery}&quot;.`"
          actionLabel="Limpar busca"
          @action="searchQuery = ''"
        />
      </section>
    </div>
  </div>
</template>
