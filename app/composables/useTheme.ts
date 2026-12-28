import { computed } from 'vue';
import type { ThemeMode } from '~/types/theme';

const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function useTheme() {
  const themeCookie = useCookie<ThemeMode>('theme', {
    default: () => 'dark',
    maxAge: THEME_COOKIE_MAX_AGE,
    sameSite: 'lax',
  });

  const theme = computed<ThemeMode>({
    get: () => (themeCookie.value === 'light' ? 'light' : 'dark'),
    set: (value) => {
      themeCookie.value = value;
    },
  });

  const isLight = computed(() => theme.value === 'light');
  const isDark = computed(() => theme.value === 'dark');

  function applyThemeToDocument(mode: ThemeMode) {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', mode);
    }
  }

  function setTheme(mode: ThemeMode) {
    theme.value = mode;
    applyThemeToDocument(mode);
  }

  function toggleTheme() {
    setTheme(isLight.value ? 'dark' : 'light');
  }

  if (import.meta.client && typeof document !== 'undefined' && !document.documentElement.hasAttribute('data-theme')) {
    applyThemeToDocument(theme.value);
  }

  return {
    theme,
    isLight,
    isDark,
    setTheme,
    toggleTheme,
  };
}
