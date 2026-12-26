import { describe, it, expect, beforeEach } from 'vitest';
import { ref } from 'vue';
import { mount } from '@vue/test-utils';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import ThemeToggle from './index.vue';
import type { ThemeMode } from '~/composables/useTheme';

const cookieRef = ref<ThemeMode>('dark');

mockNuxtImport('useCookie', () => () => cookieRef);

describe('ThemeToggle', () => {
  const mountToggle = () => mount(ThemeToggle);

  beforeEach(() => {
    cookieRef.value = 'dark';
    document.documentElement.removeAttribute('data-theme');
  });

  it('deve renderizar fixo no canto superior direito com tooltip à esquerda', () => {
    const wrapper = mountToggle();

    const container = wrapper.find('[data-testId="theme-toggle-container"]');
    expect(container.classes()).toContain('fixed');
    expect(container.classes()).toContain('top-5');
    expect(container.classes()).toContain('right-5');

    const tooltip = wrapper.find('[data-testId="tooltip-content"]');
    expect(tooltip.text()).toBe('Ativar modo claro');
    expect(tooltip.classes()).toContain('right-full');
  });

  it('deve exibir ícone de sol no modo escuro e alternar para modo claro ao clicar', async () => {
    const wrapper = mountToggle();

    const button = wrapper.find('[data-testId="theme-toggle-button"]');
    expect(button.attributes('aria-label')).toBe('Ativar modo claro');
    expect(button.attributes('aria-pressed')).toBe('false');
    expect(wrapper.find('[data-testId="theme-icon-sun"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="theme-icon-moon"]').exists()).toBe(false);

    await button.trigger('click');

    expect(cookieRef.value).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(button.attributes('aria-label')).toBe('Ativar modo escuro');
    expect(button.attributes('aria-pressed')).toBe('true');
    expect(wrapper.find('[data-testId="theme-icon-moon"]').exists()).toBe(true);
    expect(wrapper.find('[data-testId="theme-icon-sun"]').exists()).toBe(false);
  });
});
