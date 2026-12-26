import { describe, it, expect, beforeEach } from 'vitest';
import { ref } from 'vue';
import { mockNuxtImport } from '@nuxt/test-utils/runtime';
import { useTheme, type ThemeMode } from './useTheme';

const cookieRef = ref<ThemeMode>('dark');

mockNuxtImport('useCookie', () => () => cookieRef);

describe('useTheme', () => {
  beforeEach(() => {
    cookieRef.value = 'dark';
    document.documentElement.removeAttribute('data-theme');
  });

  it('deve iniciar em modo escuro por padrão', () => {
    const { theme, isDark, isLight } = useTheme();

    expect(theme.value).toBe('dark');
    expect(isDark.value).toBe(true);
    expect(isLight.value).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('deve alternar entre modo escuro e claro com toggleTheme', () => {
    const { theme, isLight, isDark, toggleTheme } = useTheme();

    toggleTheme();

    expect(theme.value).toBe('light');
    expect(isLight.value).toBe(true);
    expect(isDark.value).toBe(false);
    expect(cookieRef.value).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    toggleTheme();

    expect(theme.value).toBe('dark');
    expect(isDark.value).toBe(true);
    expect(cookieRef.value).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('deve permitir definir o tema explicitamente com setTheme', () => {
    const { theme, setTheme } = useTheme();

    setTheme('light');
    expect(theme.value).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    setTheme('dark');
    expect(theme.value).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
