import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ActionButton from './index.vue';

describe('ActionButton', () => {
  it('deve renderizar o conteúdo do slot com testId padrão e emitir click', async () => {
    const wrapper = mount(ActionButton, {
      slots: {
        default: '+ Adicionar exercício',
      },
    });

    const button = wrapper.find('[data-testId="action-button"]');
    expect(button.exists()).toBe(true);
    expect(button.text()).toBe('+ Adicionar exercício');

    await button.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('deve aceitar testId, ariaLabel e disabled customizados', async () => {
    const wrapper = mount(ActionButton, {
      props: {
        testId: 'custom-action-button',
        ariaLabel: 'Voltar',
        disabled: true,
      },
      slots: {
        default: 'Voltar',
      },
    });

    const button = wrapper.find('[data-testId="custom-action-button"]');
    expect(button.exists()).toBe(true);
    expect(button.attributes('aria-label')).toBe('Voltar');
    expect(button.attributes('disabled')).toBeDefined();

    await button.trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
  });
});
