import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Select from './index.vue';

const options = [
  { label: 'Peito', value: 'chest' },
  { label: 'Costas', value: 'back' },
  { label: 'Pernas', value: 'legs', disabled: true },
];

describe('Select', () => {
  it('deve renderizar o placeholder quando nada estiver selecionado', () => {
    const wrapper = mount(Select, { props: { options, placeholder: 'Selecione' } });

    expect(wrapper.find('[data-testId="custom-select-value"]').text()).toBe('Selecione');
    expect(wrapper.find('[data-testId="custom-select-options"]').exists()).toBe(false);
    expect(wrapper.find('.border-border').exists()).toBe(true);
  });

  it('deve renderizar label e associar ao trigger', () => {
    const wrapper = mount(Select, { props: { options, label: 'Grupo muscular', name: 'muscle group' } });

    expect(wrapper.find('label').text()).toBe('Grupo muscular');
    expect(wrapper.find('label').attributes('for')).toBe('muscle-group');
    expect(wrapper.find('button').attributes('id')).toBe('muscle-group');
  });

  it('deve abrir a lista de opções ao clicar', async () => {
    const wrapper = mount(Select, { props: { options } });

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');

    expect(wrapper.findAll('[data-testId="custom-select-option"]')).toHaveLength(3);
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');
  });

  it('deve emitir update:modelValue e fechar ao selecionar uma opção', async () => {
    const wrapper = mount(Select, { props: { options } });

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');
    await wrapper.findAll('[data-testId="custom-select-option"]')[1]!.trigger('click');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['back']);
    expect(wrapper.find('[data-testId="custom-select-options"]').exists()).toBe(false);
  });

  it('deve exibir o label da opção selecionada', () => {
    const wrapper = mount(Select, { props: { options, modelValue: 'chest' } });

    expect(wrapper.find('[data-testId="custom-select-value"]').text()).toBe('Peito');
  });

  it('não deve selecionar opção desabilitada', async () => {
    const wrapper = mount(Select, { props: { options } });

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');
    await wrapper.findAll('[data-testId="custom-select-option"]')[2]!.trigger('click');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('não deve abrir quando desabilitado', async () => {
    const wrapper = mount(Select, { props: { options, disabled: true } });

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');

    expect(wrapper.find('[data-testId="custom-select-options"]').exists()).toBe(false);
  });

  it('deve exibir estado de erro', () => {
    const wrapper = mount(Select, { props: { options, error: 'Campo obrigatório' } });

    expect(wrapper.text()).toContain('Campo obrigatório');
    expect(wrapper.find('.border-error').exists()).toBe(true);
    expect(wrapper.find('.border-border').exists()).toBe(false);
  });

  it('não deve exibir campo de busca quando searchable for false', async () => {
    const wrapper = mount(Select, { props: { options } });

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');

    expect(wrapper.find('[data-testId="custom-select-search"]').exists()).toBe(false);
  });

  it('deve filtrar opções ignorando acentos e maiúsculas quando searchable for true', async () => {
    const accentedOptions = [
      { label: 'Supino Reto (Peito)', value: 1 },
      { label: 'Tríceps Pulley (Tríceps)', value: 2 },
      { label: 'Elevação Lateral (Ombros)', value: 3 },
    ];
    const wrapper = mount(Select, {
      props: {
        options: accentedOptions,
        searchable: true,
        searchPlaceholder: 'Buscar exercício...',
      },
    });

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');

    const searchInput = wrapper.find('[data-testId="custom-select-search"]');
    expect(searchInput.exists()).toBe(true);
    expect(searchInput.attributes('placeholder')).toBe('Buscar exercício...');

    await searchInput.setValue('triceps');
    const filtered = wrapper.findAll('[data-testId="custom-select-option"]');
    expect(filtered).toHaveLength(1);
    expect(filtered[0]!.text()).toBe('Tríceps Pulley (Tríceps)');

    await searchInput.setValue('inexistente');
    expect(wrapper.findAll('[data-testId="custom-select-option"]')).toHaveLength(0);
    expect(wrapper.find('[data-testId="custom-select-empty"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="custom-select-empty"]').text()).toBe(
      'Nenhum resultado encontrado'
    );
  });

  it('deve limpar a busca ao selecionar uma opção e reabrir', async () => {
    const wrapper = mount(Select, { props: { options, searchable: true } });

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');
    await wrapper.find('[data-testId="custom-select-search"]').setValue('cos');
    expect(wrapper.findAll('[data-testId="custom-select-option"]')).toHaveLength(1);

    await wrapper.findAll('[data-testId="custom-select-option"]')[0]!.trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['back']);

    await wrapper.find('[data-testId="custom-select-trigger"]').trigger('click');
    expect((wrapper.find('[data-testId="custom-select-search"]').element as HTMLInputElement).value).toBe('');
    expect(wrapper.findAll('[data-testId="custom-select-option"]')).toHaveLength(3);
  });
});
