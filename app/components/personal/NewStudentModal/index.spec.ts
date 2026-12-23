import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { toast } from 'vue3-toastify';
import NewStudentModal from './index.vue';
import { hasNewStudentFormErrors, validateNewStudentForm } from './schema';
import { createUser } from '~/services/user';

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/user', () => ({
  createUser: vi.fn(),
}));

describe('NewStudentModal', () => {
  const mountModal = (modelValue = true) =>
    mount(NewStudentModal, {
      props: {
        modelValue,
      },
      global: {
        stubs: {
          CloseSVG: true,
          EyeSVG: true,
          CloseEye: true,
        },
      },
    });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve renderizar o formulário quando aberto e manter o botão cadastrar desabilitado inicialmente', () => {
    const wrapper = mountModal(true);

    expect(wrapper.find('[data-testId="new-student-form"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Novo Aluno');
    expect(
      wrapper.find('[data-testId="submit-new-student-button"]').attributes('disabled')
    ).toBeDefined();
  });

  it('deve cadastrar o aluno, emitir created e fechar o modal ao submeter dados válidos', async () => {
    vi.mocked(createUser).mockResolvedValue({
      id: 42,
      userName: 'joao.silva',
      email: 'joao@email.com',
      global: {
        id: 10,
        name: 'João Silva',
        userId: 42,
        personalId: 1,
      },
    });

    const wrapper = mountModal(true);

    await wrapper.find('input[name="student-name"]').setValue('João Silva');
    await wrapper.find('input[name="student-username"]').setValue('joao.silva');
    await wrapper.find('input[name="student-email"]').setValue('joao@email.com');
    await wrapper.find('input[name="student-password"]').setValue('123456');
    await wrapper.find('input[name="student-confirm-password"]').setValue('123456');

    const submitBtn = wrapper.find('[data-testId="submit-new-student-button"]');
    expect(submitBtn.attributes('disabled')).toBeUndefined();

    await wrapper.find('[data-testId="new-student-form"]').trigger('submit.prevent');
    await flushPromises();

    expect(createUser).toHaveBeenCalledWith({
      name: 'João Silva',
      userName: 'joao.silva',
      email: 'joao@email.com',
      password: '123456',
    });
    expect(toast.success).toHaveBeenCalledWith('Aluno cadastrado com sucesso!');
    expect(wrapper.emitted('created')?.[0]).toEqual([
      {
        id: 10,
        name: 'João Silva',
        userName: 'joao.silva',
        email: 'joao@email.com',
        workoutsCount: 0,
        lastWorkout: undefined,
        workouts: [],
      },
    ]);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);
  });

  it('deve exibir erro de conflito quando a API retornar 409', async () => {
    vi.mocked(createUser).mockRejectedValue({
      response: { status: 409 },
    });

    const wrapper = mountModal(true);

    await wrapper.find('input[name="student-username"]').setValue('joao.silva');
    await wrapper.find('input[name="student-email"]').setValue('joao@email.com');
    await wrapper.find('input[name="student-password"]').setValue('123456');
    await wrapper.find('input[name="student-confirm-password"]').setValue('123456');

    await wrapper.find('[data-testId="new-student-form"]').trigger('submit.prevent');
    await flushPromises();

    expect(toast.error).toHaveBeenCalledWith(
      'Já existe um usuário com este nome de usuário ou e-mail.'
    );
    expect(wrapper.emitted('created')).toBeFalsy();
  });

  it('deve validar corretamente o formulário através do schema', () => {
    const invalidErrors = validateNewStudentForm({
      name: '',
      userName: '',
      email: 'email-invalido',
      password: '123',
      confirmPassword: '456',
    });
    expect(hasNewStudentFormErrors(invalidErrors)).toBe(true);
    expect(invalidErrors.userName).toBe('Nome de usuário é obrigatório');
    expect(invalidErrors.email).toBe('E-mail inválido');
    expect(invalidErrors.password).toBe('A senha deve ter no mínimo 6 caracteres');
    expect(invalidErrors.confirmPassword).toBe('As senhas não conferem');

    const validErrors = validateNewStudentForm({
      name: 'João Silva',
      userName: 'joao.silva',
      email: 'joao@email.com',
      password: '123456',
      confirmPassword: '123456',
    });
    expect(hasNewStudentFormErrors(validErrors)).toBe(false);
    expect(validErrors).toEqual({});
  });
});
