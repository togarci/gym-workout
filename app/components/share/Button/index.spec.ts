import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Button from './index.vue';

describe('Button', () => {
  it('deve renderizar o conteúdo do slot', () => {
    const wrapper = mount(Button, {
      slots: {
        default: 'Clique aqui',
      },
    });
    expect(wrapper.text()).toContain('Clique aqui');
  });

  it('deve emitir o evento de click ao ser clicado', async () => {
    const wrapper = mount(Button);
    await wrapper.trigger('click');
    expect(wrapper.emitted()).toHaveProperty('click');
  });

  it('deve aplicar as props padrão corretamente', () => {
    const wrapper = mount(Button);
    const button = wrapper.find('button');

    expect(button.attributes('type')).toBe('button');
    expect(button.classes()).toContain('bg-primary');
    expect(button.classes()).toContain('text-background');
    expect(button.classes()).toContain('px-5');
    expect(button.classes()).toContain('py-4');
  });

  it('deve aplicar o estilo da variante secondary', () => {
    const wrapper = mount(Button, {
      props: { variant: 'secondary' },
    });
    const button = wrapper.find('button');

    expect(button.classes()).toContain('bg-surface-elevated');
    expect(button.classes()).toContain('text-text-primary');
    expect(button.classes()).toContain('border-border');
  });

  it('deve aplicar o estilo da variante danger', () => {
    const wrapper = mount(Button, {
      props: { variant: 'danger' },
    });
    const button = wrapper.find('button');

    expect(button.classes()).toContain('bg-error/15');
    expect(button.classes()).toContain('border');
    expect(button.classes()).toContain('text-error');
    expect(button.classes()).toContain('border-error/60');
  });

  it('deve aplicar o estilo desabilitado da variante danger', () => {
    const wrapper = mount(Button, {
      props: { variant: 'danger', disabled: true },
    });
    const button = wrapper.find('button');

    expect(button.element.disabled).toBe(true);
    expect(button.classes()).toContain('bg-error/10');
    expect(button.classes()).toContain('text-error/50');
    expect(button.classes()).toContain('border-error/30');
    expect(button.classes()).not.toContain('bg-error/15');
    expect(button.classes()).not.toContain('bg-primary/40');
  });

  it('deve aplicar o estilo do tamanho sm', () => {
    const wrapper = mount(Button, {
      props: { size: 'sm' },
    });
    const button = wrapper.find('button');

    expect(button.classes()).toContain('px-3');
    expect(button.classes()).toContain('py-2');
  });

  it('deve estar desabilitado quando a prop disabled for true', () => {
    const wrapper = mount(Button, {
      props: { disabled: true },
    });
    const button = wrapper.find('button');

    expect(button.element.disabled).toBe(true);
    expect(button.classes()).toContain('bg-primary/40');
    expect(button.classes()).toContain('text-background/70');
    expect(button.classes()).not.toContain('bg-primary');
  });
});
