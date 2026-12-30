import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import PersonalHomePage from './index.vue';
import { mockPersonalStudents } from '~~/tests/fixtures/mockPersonalStudents';
import { getPersonalTeam } from '~/services/personal';

const { pushMock } = vi.hoisted(() => ({ pushMock: vi.fn() }));

mockNuxtImport('useRoute', () => () => ({
  params: { userName: 'togarci' },
}));

mockNuxtImport('useRouter', () => () => ({
  push: pushMock,
}));

vi.mock('~/services/personal', () => ({
  getPersonalTeam: vi.fn(),
}));

describe('PersonalHomePage', () => {
  const NuxtLinkStub = {
    template: '<a :href="href"><slot /></a>',
    props: ['href'],
  };

  const mockTeamResponse = {
    statusCode: 200,
    data: mockPersonalStudents.map((student) => ({
      id: student.id,
      name: student.name,
      userId: student.userId,
      personalId: 1,
      user: {
        id: student.userId,
        userName: student.userName,
        email: student.email,
      },
      workouts: Array.from({ length: student.workoutsCount }, (_, idx) => ({
        id: student.id * 100 + idx + 1,
        workoutId: idx + 1,
        assignedAt: '2026-10-15T12:00:00.000Z',
        workout: {
          id: idx + 1,
          name: idx === 0 && student.lastWorkout ? student.lastWorkout : `Treino ${idx + 1}`,
          description: `Descrição do treino ${idx + 1}`,
        },
      })),
    })),
  };

  const mountPage = async () => {
    const wrapper = mount(PersonalHomePage, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
          UsersSVG: true,
          FitSVG: true,
          ExerciseSVG: true,
          LogoutSVG: true,
          CloseSVG: true,
          MenuSVG: true,
        },
      },
    });
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getPersonalTeam).mockResolvedValue(mockTeamResponse);
  });

  it('deve renderizar a saudação ao personal e todos os alunos retornados pela API', async () => {
    const wrapper = await mountPage();

    expect(getPersonalTeam).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('Olá, togarci');
    expect(wrapper.findAll('[data-testId="student-card"]').length).toBe(
      mockPersonalStudents.length
    );
    expect(wrapper.find('[data-testId="students-counter"]').text()).toContain(
      `Exibindo ${mockPersonalStudents.length} de ${mockPersonalStudents.length} alunos`
    );
  });

  it('deve filtrar os alunos pelo input de busca', async () => {
    const wrapper = await mountPage();

    const input = wrapper.find('[data-testId="custom-text-input"]');
    await input.setValue('Mariana');

    const cards = wrapper.findAll('[data-testId="student-card"]');
    expect(cards.length).toBe(1);
    expect(cards[0]?.text()).toContain('Mariana Costa');
    expect(wrapper.find('[data-testId="students-counter"]').text()).toContain(
      `Exibindo 1 de ${mockPersonalStudents.length} alunos`
    );
  });

  it('deve exibir estado vazio quando nenhum aluno corresponder à busca e limpar ao clicar no botão', async () => {
    const wrapper = await mountPage();

    const input = wrapper.find('[data-testId="custom-text-input"]');
    await input.setValue('aluno-inexistente-xyz');

    expect(wrapper.find('[data-testId="students-empty-state"]').exists()).toBe(true);
    expect(wrapper.findAll('[data-testId="student-card"]').length).toBe(0);

    await wrapper.find('[data-testId="clear-search-button"]').trigger('click');

    expect(wrapper.find('[data-testId="students-empty-state"]').exists()).toBe(false);
    expect(wrapper.findAll('[data-testId="student-card"]').length).toBe(
      mockPersonalStudents.length
    );
  });

  it('deve navegar para a página de cadastro ao clicar no botão Novo aluno', async () => {
    const wrapper = await mountPage();

    await wrapper.find('[data-testId="new-student-button"]').trigger('click');

    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/student/new');
  });

  it('deve navegar para a página de edição usando userId ao clicar em um StudentCard', async () => {
    const wrapper = await mountPage();

    const cards = wrapper.findAll('[data-testId="student-card"]');
    await cards[0]?.trigger('click');

    expect(pushMock).toHaveBeenCalledWith('/personal/togarci/student/101');
  });
});
