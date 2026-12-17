import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import WorkoutCard from './index.vue';
import type { WorkoutListItem } from '~/services/workout';

describe('WorkoutCard', () => {
  const workout: WorkoutListItem = {
    id: 1,
    name: 'Treino A - Peito e Tríceps',
    description: 'Foco em hipertrofia de membros superiores',
    _count: {
      exercises: 6,
      globals: 2,
    },
  };

  const mountCard = (item: WorkoutListItem = workout) =>
    mount(WorkoutCard, {
      props: { workout: item },
      global: {
        stubs: {
          FitSVG: true,
        },
      },
    });

  it('deve renderizar nome, descrição, contagem de alunos e exercícios', () => {
    const wrapper = mountCard();

    expect(wrapper.find('[data-testId="workout-name"]').text()).toBe('Treino A - Peito e Tríceps');
    expect(wrapper.find('[data-testId="workout-description"]').text()).toBe(
      'Foco em hipertrofia de membros superiores'
    );
    expect(wrapper.find('[data-testId="workout-students-count"]').text()).toBe(
      '2 alunos vinculados'
    );
    expect(wrapper.find('[data-testId="workout-exercises-count"]').text()).toBe('Exercícios: 6');
    expect(wrapper.text()).toContain('Editar treino →');
  });

  it('deve exibir fallback quando não houver descrição e singular para 1 aluno', () => {
    const wrapper = mountCard({
      id: 2,
      name: 'Treino B - Costas',
      description: null,
      _count: {
        exercises: 4,
        globals: 1,
      },
    });

    expect(wrapper.find('[data-testId="workout-description-empty"]').text()).toBe(
      'Sem descrição cadastrada'
    );
    expect(wrapper.find('[data-testId="workout-students-count"]').text()).toBe('1 aluno vinculado');
  });

  it('deve emitir select com o treino ao clicar no card', async () => {
    const wrapper = mountCard();

    await wrapper.find('[data-testId="workout-card"]').trigger('click');

    expect(wrapper.emitted('select')).toBeTruthy();
    expect(wrapper.emitted('select')?.[0]).toEqual([workout]);
  });
});
