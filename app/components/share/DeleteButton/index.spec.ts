import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import DeleteButton from './index.vue';

describe('DeleteButton', () => {
  const defaultStubs = {
    TrashSVG: true,
    CloseSVG: true,
  };

  it('deve abrir o modal de confirmação ao clicar e cancelar sem emitir confirm', async () => {
    const wrapper = mount(DeleteButton, {
      props: {
        confirmTitle: 'Excluir Treino',
        confirmMessage: 'Deseja realmente excluir o treino?',
        confirmDescription: 'Esta ação é irreversível.',
      },
      global: {
        stubs: defaultStubs,
      },
    });

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);

    await wrapper.find('[data-testId="delete-button"]').trigger('click');

    const modalContent = wrapper.find('[data-testId="confirm-delete-modal"]');
    expect(modalContent.exists()).toBe(true);
    expect(wrapper.text()).toContain('Excluir Treino');
    expect(modalContent.text()).toContain('Deseja realmente excluir o treino?');
    expect(modalContent.text()).toContain('Esta ação é irreversível.');
    expect(wrapper.emitted('confirm')).toBeUndefined();

    await wrapper.find('[data-testId="modal-cancel-button"]').trigger('click');

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);
    expect(wrapper.emitted('confirm')).toBeUndefined();
  });

  it('deve emitir confirm e fechar o modal ao confirmar a exclusão', async () => {
    const wrapper = mount(DeleteButton, {
      global: {
        stubs: defaultStubs,
      },
    });

    await wrapper.find('[data-testId="delete-button"]').trigger('click');
    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(true);

    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');

    expect(wrapper.emitted('confirm')).toHaveLength(1);
    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);
  });

  it('deve suportar o slot confirm-content customizado', async () => {
    const wrapper = mount(DeleteButton, {
      slots: {
        'confirm-content': '<p data-testId="custom-confirm-text">Conteúdo customizado</p>',
      },
      global: {
        stubs: defaultStubs,
      },
    });

    await wrapper.find('[data-testId="delete-button"]').trigger('click');

    expect(wrapper.find('[data-testId="custom-confirm-text"]').text()).toBe('Conteúdo customizado');
  });

  it('deve emitir click diretamente sem abrir modal quando useConfirm for false', async () => {
    const wrapper = mount(DeleteButton, {
      props: {
        useConfirm: false,
      },
      global: {
        stubs: defaultStubs,
      },
    });

    await wrapper.find('[data-testId="delete-button"]').trigger('click');

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(false);
    expect(wrapper.emitted('click')).toHaveLength(1);
    expect(wrapper.emitted('confirm')).toBeUndefined();
  });
});
