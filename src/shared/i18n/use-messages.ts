import { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, type MessageKey, type MessageParams, translate } from './messages';

export const LocaleContext = createContext(DEFAULT_LOCALE);

export function useMessages() {
  const locale = useContext(LocaleContext);
  return { locale, t: (key: MessageKey, params?: MessageParams) => translate(locale, key, params) };
}
