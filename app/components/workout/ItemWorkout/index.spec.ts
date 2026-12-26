import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ItemWorkout from './index.vue';
import type { StudentWorkoutExercise } from '~/services/workout';

describe('ItemWorkout', () => {
  const defaultExercise: StudentWorkoutExercise = {
    id: 1,
    name: 'Supino Reto',
    sets: 4,
    reps: '12',
    restTime: 60,
    tags: ['Drop-set'],
  };

  const mountItem = (
    exercise: StudentWorkoutExercise = defaultExercise,
    modelValue = false
  ) =>
    mount(ItemWorkout, {
      props: {
        exercise,
        modelValue,
      },
      global: {
        stubs: {
          Checkbox: true,
          InfoSVG: true,
          FitSVG: true,
        },
      },
    });

  it('deve renderizar nome, séries, repetições, descanso e tags do exercício', () => {
    const wrapper = mountItem();

    expect(wrapper.find('[data-testId="item-name"]').text()).toBe('Supino Reto');
    expect(wrapper.text()).toContain('Série:');
    expect(wrapper.text()).toContain('4');
    expect(wrapper.text()).toContain('12');
    expect(wrapper.find('[data-testId="item-rest-time"]').text()).toContain('60s');
    expect(wrapper.find('[data-testId="item-tags"]').text()).toContain('Drop-set');
    expect(wrapper.find('[data-testId="obs-btn"]').exists()).toBe(false);
    expect(wrapper.find('[data-testId="weight-btn"]').text()).toContain('Peso');
  });

  it('deve emitir update:modelValue ao clicar ou pressionar Enter no card', async () => {
    const wrapper = mountItem();

    const card = wrapper.find('[data-testId="item-container"]');
    await card.trigger('click');
    await card.trigger('keydown.enter');

    expect(wrapper.emitted('update:modelValue')).toEqual([[true], [false]]);
  });

  it('deve emitir openObs sem alternar o checkbox ao clicar no botão Obs', async () => {
    const exerciseWithObs: StudentWorkoutExercise = {
      ...defaultExercise,
      obs: 'Descer controlado',
    };
    const wrapper = mountItem(exerciseWithObs);

    const obsButton = wrapper.find('[data-testId="obs-btn"]');
    expect(obsButton.exists()).toBe(true);

    await obsButton.trigger('click');

    expect(wrapper.emitted('openObs')?.[0]).toEqual([exerciseWithObs]);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('deve exibir o peso formatado e emitir openWeight sem alternar o checkbox', async () => {
    const exerciseWithWeight: StudentWorkoutExercise = {
      ...defaultExercise,
      weight: '45',
    };
    const wrapper = mountItem(exerciseWithWeight);

    const weightButton = wrapper.find('[data-testId="weight-btn"]');
    expect(weightButton.text()).toContain('45 kg');

    await weightButton.trigger('click');

    expect(wrapper.emitted('openWeight')?.[0]).toEqual([exerciseWithWeight]);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
