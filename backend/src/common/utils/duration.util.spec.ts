import { daysToMs, durationToMs } from './duration.util';

describe('duration.util', () => {
  it.each([
    ['30s', 30_000],
    ['15m', 900_000],
    ['2h', 7_200_000],
    ['7d', 604_800_000],
  ])('should convert %s to %d ms', (input, expected) => {
    expect(durationToMs(input)).toBe(expected);
  });

  it('should reject an unknown format', () => {
    expect(() => durationToMs('15 minutes')).toThrow(/Invalid duration/);
  });

  it('should convert days', () => {
    expect(daysToMs(7)).toBe(604_800_000);
  });
});
