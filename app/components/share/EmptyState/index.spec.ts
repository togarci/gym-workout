import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EmptyState from './index.vue';

describe('EmptyState', () => {
  it('deve renderizar título e descrição', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'Nenhum item encontrado',
        description: 'Tente alterar os filtros da busca.',
      },
    });

    expect(wrapper.find('[data-testId="empty-state"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Nenhum item encontrado');
    expect(wrapper.text()).toContain('Tente alterar os filtros da busca.');
    expect(wrapper.find('[data-testId="empty-state-action"]').exists()).toBe(false);
  });

  it('deve renderizar botão de ação quando actionLabel for informado e emitir action ao clicar', async () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'Nenhum aluno encontrado',
        actionLabel: 'Limpar busca',
        testId: 'students-empty-state',
        actionTestId: 'clear-search-button',
      },
    });

    expect(wrapper.find('[data-testId="students-empty-state"]').exists()).toBe(true);
    const button = wrapper.find('[data-testId="clear-search-button"]');
    expect(button.exists()).toBe(true);
    expect(button.text()).toBe('Limpar busca');

    await button.trigger('click');
    expect(wrapper.emitted('action')).toHaveLength(1);
  });

  it('deve suportar slots icon e action customizados', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: 'Sem treinos',
      },
      slots: {
        icon: '<span data-testId="custom-icon">icon</span>',
        action: '<button data-testId="custom-action">Criar</button>',
      },
    });

    expect(wrapper.find('[data-testId="custom-icon"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="custom-action"]').exists()).toBe(true);
  });

  it('deve renderizar a variante compact com estilização em caixa para modais e seções', () => {
    const wrapper = mount(EmptyState, {
      props: {
        variant: 'compact',
        title: 'Nenhum exercício adicionado a este treino.',
        testId: 'compact-empty-state',
      },
    });

    const container = wrapper.find('[data-testId="compact-empty-state"]');
    expect(container.exists()).toBe(true);
    expect(container.classes()).toContain('border');
    expect(container.classes()).toContain('bg-background');
    expect(wrapper.find('p').classes()).toContain('italic');
    expect(wrapper.text()).toContain('Nenhum exercício adicionado a este treino.');
  });
});
