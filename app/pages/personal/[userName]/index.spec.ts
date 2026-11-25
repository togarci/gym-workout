import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import PersonalHomePage from './index.vue';
import { mockPersonalStudents } from '~/states/mockPersonalStudents';
import { deleteWorkoutUser, getPersonalTeam } from '~/services/personal';

const { pushMock } = vi.hoisted(() => ({ pushMock: vi.fn() }));

mockNuxtImport('useRoute', () => () => ({
  params: { userName: 'togarci' },
}));

mockNuxtImport('useRouter', () => () => ({
  push: pushMock,
}));

vi.mock('vue3-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('~/services/auth', () => ({
  logoutUser: vi.fn(),
}));

vi.mock('~/services/personal', () => ({
  getPersonalTeam: vi.fn(),
  deleteWorkoutUser: vi.fn(),
  setWorkoutUser: vi.fn(),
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
      userId: student.id,
      personalId: 1,
      user: {
        id: student.id,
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

  it('deve renderizar a navbar lateral, saudação ao personal e todos os alunos retornados pela API', async () => {
    const wrapper = await mountPage();

    expect(getPersonalTeam).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[data-testId="personal-sidebar"]').exists()).toBe(true);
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

  it('deve abrir o modal com as informações do aluno e treinos atribuídos ao clicar em um StudentCard', async () => {
    const wrapper = await mountPage();

    expect(wrapper.find('[data-testId="student-details-modal"]').exists()).toBe(false);

    const cards = wrapper.findAll('[data-testId="student-card"]');
    await cards[0]?.trigger('click');

    expect(wrapper.find('[data-testId="student-details-modal"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="modal-student-name"]').text()).toBe('Lucas Mendes');
    expect(wrapper.find('[data-testId="modal-student-username"]').text()).toBe('@lucas.mendes');
    expect(wrapper.find('[data-testId="modal-student-email"]').text()).toBe(
      'lucas.mendes@email.com'
    );
    expect(wrapper.findAll('[data-testId="modal-workout-item"]').length).toBe(4);
    expect(wrapper.text()).toContain('Treino A - Peito e Tríceps');
  });

  it('deve remover o treino da lista do aluno ao desvincular no modal', async () => {
    vi.mocked(deleteWorkoutUser).mockResolvedValue({
      statusCode: 200,
      message: 'Treino desvinculado do aluno com sucesso.',
    });

    const wrapper = await mountPage();

    const cards = wrapper.findAll('[data-testId="student-card"]');
    await cards[0]?.trigger('click');

    expect(wrapper.findAll('[data-testId="modal-workout-item"]').length).toBe(4);

    const deleteButtons = wrapper.findAll('[data-testId="delete-workout-button"]');
    await deleteButtons[0]?.trigger('click');

    expect(wrapper.find('[data-testId="confirm-delete-modal"]').exists()).toBe(true);
    expect(deleteWorkoutUser).not.toHaveBeenCalled();

    await wrapper.find('[data-testId="modal-confirm-button"]').trigger('click');
    await flushPromises();

    expect(deleteWorkoutUser).toHaveBeenCalledWith(101);
    expect(wrapper.findAll('[data-testId="modal-workout-item"]').length).toBe(3);
    expect(wrapper.text()).toContain('Treinos atribuídos (3)');
  });
});
