import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ReorderButtons from './index.vue';

describe('ReorderButtons', () => {
  it('deve emitir moveUp e moveDown ao clicar nos botões habilitados', async () => {
    const wrapper = mount(ReorderButtons);

    await wrapper.find('[data-testId="move-up-button"]').trigger('click');
    await wrapper.find('[data-testId="move-down-button"]').trigger('click');

    expect(wrapper.emitted('moveUp')).toHaveLength(1);
    expect(wrapper.emitted('moveDown')).toHaveLength(1);
  });

  it('deve desabilitar os botões conforme canMoveUp e canMoveDown', async () => {
    const wrapper = mount(ReorderButtons, {
      props: {
        canMoveUp: false,
        canMoveDown: false,
      },
    });

    const upButton = wrapper.find('[data-testId="move-up-button"]');
    const downButton = wrapper.find('[data-testId="move-down-button"]');

    expect((upButton.element as HTMLButtonElement).disabled).toBe(true);
    expect((downButton.element as HTMLButtonElement).disabled).toBe(true);

    await upButton.trigger('click');
    await downButton.trigger('click');

    expect(wrapper.emitted('moveUp')).toBeUndefined();
    expect(wrapper.emitted('moveDown')).toBeUndefined();
  });

  it('deve respeitar aria-labels e testIds customizados', () => {
    const wrapper = mount(ReorderButtons, {
      props: {
        upAriaLabel: 'Mover exercício para cima',
        downAriaLabel: 'Mover exercício para baixo',
        upTestId: 'move-exercise-up-button',
        downTestId: 'move-exercise-down-button',
      },
    });

    expect(wrapper.find('[data-testId="move-exercise-up-button"]').attributes('aria-label')).toBe(
      'Mover exercício para cima'
    );
    expect(wrapper.find('[data-testId="move-exercise-down-button"]').attributes('aria-label')).toBe(
      'Mover exercício para baixo'
    );
  });
});
