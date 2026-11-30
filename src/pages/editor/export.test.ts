import { describe, expect, it } from 'vitest';
import { formatTimestamp } from '@/shared/time';
import { toSrt, toTxt, toVtt } from './export';

const segments = [
  { id: 'a', start: 1.25, end: 3.5, text: 'Hello world' },
  { id: 'b', start: 4, end: 5.001, text: 'Second line' },
];
describe('caption exports', () => {
  it('formats SRT timestamps', () => expect(formatTimestamp(3661.023)).toBe('01:01:01,023'));
  it('creates compliant SRT', () =>
    expect(toSrt(segments)).toContain('00:00:01,250 --> 00:00:03,500\nHello world'));
  it('creates VTT header and decimal timestamps', () =>
    expect(toVtt(segments)).toMatch(/^WEBVTT\n\n00:00:01\.250/));
  it('creates plain text', () => expect(toTxt(segments)).toBe('Hello world\n\nSecond line'));
  it('rejects invalid timestamps in both timed export formats', () => {
    const invalid = [{ ...segments[0], end: 0 }];
    expect(() => toSrt(invalid)).toThrow(/invalid timestamps/i);
    expect(() => toVtt(invalid)).toThrow(/invalid timestamps/i);
  });
});
