export enum ThemePreference {
  Light = 'light',
  Dark = 'dark',
  System = 'system',
}

export const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)';

export function isDarkTheme(theme: ThemePreference, systemDark: boolean) {
  return theme === ThemePreference.Dark || (theme === ThemePreference.System && systemDark);
}

export function applyTheme(
  theme: ThemePreference,
  systemDark = matchMedia(SYSTEM_THEME_QUERY).matches
) {
  const dark = isDarkTheme(theme, systemDark);
  document.documentElement.classList.toggle(ThemePreference.Dark, dark);
  document.documentElement.dataset.theme = theme;
}
