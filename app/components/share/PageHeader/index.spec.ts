import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PageHeader from './index.vue';

describe('PageHeader', () => {
  it('deve renderizar título, subtítulo, badge de contagem e input de busca', () => {
    const wrapper = mount(PageHeader, {
      props: {
        title: 'Treinos',
        subtitle: 'Gerencie seus treinos cadastrados.',
        count: 12,
        countLabel: 'Treinos',
        searchName: 'buscar-treino',
        searchLabel: 'Buscar treino',
        searchPlaceholder: 'Digite o nome do treino...',
      },
    });

    expect(wrapper.text()).toContain('Treinos');
    expect(wrapper.text()).toContain('Gerencie seus treinos cadastrados.');
    expect(wrapper.find('[data-testId="page-header-count"]').text()).toContain('12');
    expect(wrapper.find('[data-testId="page-header-count"]').text()).toContain('Treinos');
    expect(wrapper.find('[data-testId="custom-text-input"]').exists()).toBe(true);
  });

  it('deve atualizar v-model ao digitar no campo de busca', async () => {
    const wrapper = mount(PageHeader, {
      props: {
        title: 'Alunos',
      },
    });

    const input = wrapper.find('[data-testId="custom-text-input"]');
    await input.setValue('Mariana');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Mariana']);
  });

  it('deve ocultar input de busca quando showSearch for false e renderizar slots', () => {
    const wrapper = mount(PageHeader, {
      props: {
        title: 'Exercícios',
        showSearch: false,
      },
      slots: {
        actions: '<button data-testId="add-btn">Novo</button>',
        filters: '<div data-testId="custom-filter">Filtro</div>',
      },
    });

    expect(wrapper.find('[data-testId="custom-text-input"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="add-btn"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="custom-filter"]').exists()).toBe(true);
  });
});
