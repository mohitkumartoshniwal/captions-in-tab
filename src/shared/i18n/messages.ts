import { LIMITS } from '@/shared/constants';
import { type Locale, localeCatalogs, type MessageKey } from './locale-catalogs';

export { DEFAULT_LOCALE, isLocale, Locale, type MessageKey } from './locale-catalogs';

export type MessageParams = Readonly<Record<string, string | number>>;
const mediaLimits = {
  audio: LIMITS.audioMiB,
  video: LIMITS.videoMiB,
  minutes: LIMITS.durationMinutes,
};

export function translate(locale: Locale, key: MessageKey, params: MessageParams = {}) {
  const values: MessageParams = { ...mediaLimits, ...params };
  return localeCatalogs[locale].messages[key].replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder
  );
}
