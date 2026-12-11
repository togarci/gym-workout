import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import PersonalLayout from './personal.vue';
import { logoutUser } from '~/services/auth';

const { pushMock } = vi.hoisted(() => ({ pushMock: vi.fn() }));

mockNuxtImport('useRoute', () => () => ({
  params: { userName: 'togarci' },
}));

mockNuxtImport('useRouter', () => () => ({
  push: pushMock,
}));

vi.mock('~/services/auth', () => ({
  logoutUser: vi.fn(),
}));

describe('PersonalLayout', () => {
  const mountLayout = () =>
    mount(PersonalLayout, {
      slots: {
        default: '<div data-testId="slot-content">Conteúdo da página</div>',
      },
      global: {
        stubs: {
          UsersSVG: true,
          FitSVG: true,
          ExerciseSVG: true,
          LogoutSVG: true,
          CloseSVG: true,
          MenuSVG: true,
        },
      },
    });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve renderizar o PersonalSidebar e o conteúdo do slot', () => {
    const wrapper = mountLayout();

    expect(wrapper.find('[data-testId="personal-sidebar"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="slot-content"]').text()).toBe('Conteúdo da página');
  });

  it('deve atualizar o item ativo da sidebar ao selecionar outra opção', async () => {
    const wrapper = mountLayout();

    const studentsBtn = wrapper.find('[data-testId="nav-item-students"]');
    const workoutsBtn = wrapper.find('[data-testId="nav-item-workouts"]');

    expect(studentsBtn.classes()).toContain('bg-primary');
    expect(workoutsBtn.classes()).not.toContain('bg-primary');

    await workoutsBtn.trigger('click');

    expect(workoutsBtn.classes()).toContain('bg-primary');
    expect(studentsBtn.classes()).not.toContain('bg-primary');
  });

  it('deve realizar logout e redirecionar para /auth/signIn ao clicar em Sair', async () => {
    vi.mocked(logoutUser).mockResolvedValue({ statusCode: 200, message: 'ok' });

    const wrapper = mountLayout();

    await wrapper.find('[data-testId="sidebar-logout-button"]').trigger('click');
    await flushPromises();

    expect(logoutUser).toHaveBeenCalledTimes(1);
    expect(pushMock).toHaveBeenCalledWith('/auth/signIn');
  });
});
