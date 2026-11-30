import { describe, expect, it } from 'vitest';
import { LIMITS } from '@/shared/constants';
import { DEFAULT_LOCALE, Locale, localeCatalogs, type MessageKey } from './locale-catalogs';
import { translate } from './messages';

describe('interface translations', () => {
  it('keeps catalog keys and interpolation placeholders in sync', () => {
    const placeholders = (message: string) => (message.match(/\{\w+\}/g) ?? []).sort();
    const reference = localeCatalogs[DEFAULT_LOCALE].messages;
    const keys = Object.keys(reference).sort() as MessageKey[];
    for (const [locale, { messages }] of Object.entries(localeCatalogs)) {
      expect(Object.keys(messages).sort(), locale).toEqual(keys);
      for (const key of keys) {
        const message = messages[key];
        expect(message.trim(), `${locale}: ${key}`).not.toBe('');
        expect(placeholders(message), `${locale}: ${key}`).toEqual(placeholders(reference[key]));
      }
    }
  });

  it('uses locale-specific word order and inserts shared limits', () => {
    expect(translate(Locale.Hindi, 'segmentMatches', { visible: 2, total: 5 })).toBe('5 में से 2 अंश');
    expect(translate(Locale.Hindi, 'audioSize')).toContain(String(LIMITS.audioMiB));
  });
});
