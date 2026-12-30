import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import PersonalLayout from './personal.vue';
import { logoutUser } from '~/services/auth';

const { pushMock, routeMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  routeMock: {
    path: '/personal/togarci',
    params: { userName: 'togarci' },
  },
}));

mockNuxtImport('useRoute', () => () => routeMock);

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
    routeMock.path = '/personal/togarci';
  });

  it('deve renderizar o PersonalSidebar, ThemeToggle e o conteúdo do slot', () => {
    const wrapper = mountLayout();

    expect(wrapper.find('[data-testId="personal-sidebar"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="theme-toggle-button"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="slot-content"]').text()).toBe('Conteúdo da página');
  });

  it('deve navegar para a rota correspondente ao selecionar outra opção da sidebar', async () => {
    const wrapper = mountLayout();

    const studentsBtn = wrapper.find('[data-testId="nav-item-students"]');
    const workoutsBtn = wrapper.find('[data-testId="nav-item-workouts"]');

    expect(studentsBtn.classes()).toContain('bg-primary');
    expect(workoutsBtn.classes()).not.toContain('bg-primary');

    await workoutsBtn.trigger('click');

    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/workout');
  });

  it('deve manter o item Meus Alunos destacado nas sub-rotas /student/new e /student/:id', () => {
    for (const path of ['/personal/togarci/student/new', '/personal/togarci/student/10']) {
      routeMock.path = path;
      const wrapper = mountLayout();

      const studentsBtn = wrapper.find('[data-testId="nav-item-students"]');
      const workoutsBtn = wrapper.find('[data-testId="nav-item-workouts"]');

      expect(studentsBtn.classes()).toContain('bg-primary');
      expect(workoutsBtn.classes()).not.toContain('bg-primary');
    }
  });

  it('deve destacar o item Treinos quando a rota atual for /workout', () => {
    routeMock.path = '/personal/togarci/workout';
    const wrapper = mountLayout();

    const studentsBtn = wrapper.find('[data-testId="nav-item-students"]');
    const workoutsBtn = wrapper.find('[data-testId="nav-item-workouts"]');

    expect(workoutsBtn.classes()).toContain('bg-primary');
    expect(studentsBtn.classes()).not.toContain('bg-primary');
  });

  it('deve manter o item Treinos destacado nas sub-rotas /workout/new e /workout/:id', () => {
    for (const path of ['/personal/togarci/workout/new', '/personal/togarci/workout/10']) {
      routeMock.path = path;
      const wrapper = mountLayout();

      const studentsBtn = wrapper.find('[data-testId="nav-item-students"]');
      const workoutsBtn = wrapper.find('[data-testId="nav-item-workouts"]');

      expect(workoutsBtn.classes()).toContain('bg-primary');
      expect(studentsBtn.classes()).not.toContain('bg-primary');
    }
  });

  it('deve navegar para /personal/togarci/exercise ao selecionar Exercícios na sidebar', async () => {
    const wrapper = mountLayout();

    const exercisesBtn = wrapper.find('[data-testId="nav-item-exercises"]');
    await exercisesBtn.trigger('click');

    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/exercise');
  });

  it('deve destacar o item Exercícios quando a rota atual for /exercise', () => {
    routeMock.path = '/personal/togarci/exercise';
    const wrapper = mountLayout();

    const studentsBtn = wrapper.find('[data-testId="nav-item-students"]');
    const exercisesBtn = wrapper.find('[data-testId="nav-item-exercises"]');

    expect(exercisesBtn.classes()).toContain('bg-primary');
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
