import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EntityCard from './index.vue';
import EntityCardSkeleton from './EntityCardSkeleton.vue';

describe('EntityCard', () => {
  it('deve renderizar título, subtítulo, slots e rodapé', () => {
    const wrapper = mount(EntityCard, {
      props: {
        title: 'Treino A - Peito',
        subtitle: 'Hipertrofia',
        footerMetric: 'Exercícios: 6',
        actionLabel: 'Ver treino →',
      },
      slots: {
        icon: '<span data-testId="card-icon">icon</span>',
        default: '<p>Supino reto, crucifixo e tríceps corda</p>',
      },
    });

    expect(wrapper.find('[data-testId="entity-card"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="card-icon"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Treino A - Peito');
    expect(wrapper.text()).toContain('Hipertrofia');
    expect(wrapper.text()).toContain('Supino reto, crucifixo e tríceps corda');
    expect(wrapper.text()).toContain('Exercícios: 6');
    expect(wrapper.text()).toContain('Ver treino →');
  });

  it('deve emitir select ao clicar no card', async () => {
    const wrapper = mount(EntityCard, {
      props: {
        title: 'Supino Reto',
      },
    });

    await wrapper.find('[data-testId="entity-card"]').trigger('click');

    expect(wrapper.emitted('select')).toHaveLength(1);
  });

  it('deve renderizar EntityCardSkeleton', () => {
    const wrapper = mount(EntityCardSkeleton);

    expect(wrapper.find('[data-testId="entity-card-skeleton"]').exists()).toBe(true);
  });
});
