import type { Locale } from '@/shared/i18n/messages';

import type { ThemePreference } from '@/shared/theme/theme';

export interface Settings {
  theme: ThemePreference;
  locale: Locale;
  modelId: string;
  language: string;
}
