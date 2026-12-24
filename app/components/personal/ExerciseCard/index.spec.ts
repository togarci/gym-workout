import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ExerciseCard from './index.vue';
import type { Exercise } from '~/services/exercise';

describe('ExerciseCard', () => {
  const exercise: Exercise = {
    id: 1,
    name: 'Supino Reto',
    muscleGroup: 'Peito',
    _count: {
      workouts: 3,
    },
  };

  const mountCard = (item: Exercise = exercise) =>
    mount(ExerciseCard, {
      props: { exercise: item },
      global: {
        stubs: {
          ExerciseSVG: true,
        },
      },
    });

  it('deve renderizar nome, grupo muscular e contagem de treinos', () => {
    const wrapper = mountCard();

    expect(wrapper.find('[data-testId="exercise-name"]').text()).toBe('Supino Reto');
    expect(wrapper.find('[data-testId="exercise-muscle-group"]').text()).toBe('Peito');
    expect(wrapper.find('[data-testId="exercise-workouts-count"]').text()).toBe(
      'Usado em: 3 treinos'
    );
    expect(wrapper.text()).toContain('Editar exercício →');
  });

  it('deve exibir fallback quando não houver grupo muscular e singular para 1 treino', () => {
    const wrapper = mountCard({
      id: 2,
      name: 'Prancha Isométrica',
      muscleGroup: null,
      _count: {
        workouts: 1,
      },
    });

    expect(wrapper.find('[data-testId="exercise-muscle-group"]').text()).toBe(
      'Sem grupo muscular'
    );
    expect(wrapper.find('[data-testId="exercise-workouts-count"]').text()).toBe(
      'Usado em: 1 treino'
    );
  });

  it('deve emitir select com o exercício ao clicar no card', async () => {
    const wrapper = mountCard();

    await wrapper.find('[data-testId="exercise-card"]').trigger('click');

    expect(wrapper.emitted('select')).toBeTruthy();
    expect(wrapper.emitted('select')?.[0]).toEqual([exercise]);
  });
});
