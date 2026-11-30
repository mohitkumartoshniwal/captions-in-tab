import { describe, expect, it, vi } from 'vitest';
import { applyTheme, ThemePreference } from './theme';

describe('theme preferences', () => {
  it('follows the operating system theme when System is selected', () => {
    const matchMedia = vi
      .fn()
      .mockReturnValueOnce({ matches: true })
      .mockReturnValueOnce({ matches: false });
    vi.stubGlobal('matchMedia', matchMedia);
    try {
      applyTheme(ThemePreference.System);
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      applyTheme(ThemePreference.System);
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
