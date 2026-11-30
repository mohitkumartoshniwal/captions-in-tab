import en from './locales/en.json';
import es from './locales/es.json';
import hi from './locales/hi.json';

export enum Locale {
  English = 'en',
  Hindi = 'hi',
  Spanish = 'es',
}

export const DEFAULT_LOCALE = Locale.English;
export type MessageKey = keyof typeof en;

export const localeCatalogs = {
  [Locale.English]: { label: 'English', messages: en },
  [Locale.Hindi]: { label: 'हिन्दी', messages: hi },
  [Locale.Spanish]: { label: 'Español', messages: es },
} satisfies Record<Locale, { label: string; messages: Record<MessageKey, string> }>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && Object.hasOwn(localeCatalogs, value);
}
