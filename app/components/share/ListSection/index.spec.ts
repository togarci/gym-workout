import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ListSection from './index.vue';

interface MockItem {
  id: number;
  name: string;
}

describe('ListSection', () => {
  const items: MockItem[] = [
    { id: 1, name: 'Treino A' },
    { id: 2, name: 'Treino B' },
  ];

  it('deve renderizar contador e itens usando o slot padrão', () => {
    const wrapper = mount(ListSection<MockItem>, {
      props: {
        title: 'Treinos',
        items,
        totalCount: 5,
        itemLabel: 'treinos',
      },
      slots: {
        default: `<template #default="{ item }"><div data-testId="row">{{ item.name }}</div></template>`,
      },
    });

    expect(wrapper.text()).toContain('Treinos');
    expect(wrapper.find('[data-testId="list-counter"]').text()).toBe('Exibindo 2 de 5 treinos');
    const rows = wrapper.findAll('[data-testId="row"]');
    expect(rows).toHaveLength(2);
    expect(rows[0]?.text()).toBe('Treino A');
    expect(rows[1]?.text()).toBe('Treino B');
  });

  it('deve renderizar estado de loading com a quantidade configurada de skeletons', () => {
    const wrapper = mount(ListSection<MockItem>, {
      props: {
        title: 'Treinos',
        items: [],
        isLoading: true,
        skeletonCount: 3,
      },
    });

    expect(wrapper.find('[data-testId="list-counter-skeleton"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="list-loading-state"]').exists()).toBe(true);
    expect(wrapper.findAll('[data-testId="entity-card-skeleton"]')).toHaveLength(3);
  });

  it('deve renderizar estado vazio e emitir clearSearch ao clicar na ação', async () => {
    const wrapper = mount(ListSection<MockItem>, {
      props: {
        title: 'Treinos',
        items: [],
        emptyTitle: 'Nenhum treino encontrado',
        emptyDescription: 'Tente outro termo.',
        emptyActionLabel: 'Limpar busca',
      },
    });

    expect(wrapper.find('[data-testId="empty-state"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Nenhum treino encontrado');

    await wrapper.find('[data-testId="empty-state-action"]').trigger('click');
    expect(wrapper.emitted('clearSearch')).toHaveLength(1);
  });

  it('deve renderizar o slot footer quando houver itens e não estiver carregando', () => {
    const wrapper = mount(ListSection<MockItem>, {
      props: {
        title: 'Exercícios',
        items,
      },
      slots: {
        default: `<template #default="{ item }"><div>{{ item.name }}</div></template>`,
        footer: `<button data-testId="load-more">Carregar mais</button>`,
      },
    });

    expect(wrapper.find('[data-testId="load-more"]').exists()).toBe(true);
  });
});
