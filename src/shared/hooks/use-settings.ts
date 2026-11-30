import { useEffect, useState, useSyncExternalStore } from 'react';
import { translate } from '@/shared/i18n/messages';
import { getSettings, saveSettings } from '@/shared/settings/preferences';
import { applyTheme, isDarkTheme, SYSTEM_THEME_QUERY, ThemePreference } from '@/shared/theme/theme';

function subscribeToSystemTheme(onChange: () => void) {
  const preference = matchMedia(SYSTEM_THEME_QUERY);
  preference.addEventListener('change', onChange);
  return () => preference.removeEventListener('change', onChange);
}

function getSystemDark() {
  return matchMedia(SYSTEM_THEME_QUERY).matches;
}

export function useSettings() {
  const [settings, setSettings] = useState(getSettings);
  const systemDark = useSyncExternalStore(subscribeToSystemTheme, getSystemDark);
  const darkTheme = isDarkTheme(settings.theme, systemDark);
  useEffect(() => {
    saveSettings(settings);
    document.documentElement.lang = settings.locale;
    document.title = translate(settings.locale, 'appTitle');
  }, [settings]);

  useEffect(() => applyTheme(settings.theme, systemDark), [settings.theme, systemDark]);

  function toggleTheme() {
    setSettings((current) => ({
      ...current,
      theme: isDarkTheme(current.theme, systemDark) ? ThemePreference.Light : ThemePreference.Dark,
    }));
  }

  return { settings, setSettings, toggleTheme, darkTheme };
}
