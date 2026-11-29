const UNIT_MS = { s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 } as const;

/** Converts `15m`, `1h`, `7d`, `30s` (the format `JWT_ACCESS_EXPIRES_IN` is validated to) to ms. */
export function durationToMs(value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) throw new Error(`Invalid duration "${value}"`);
  return Number(match[1]) * UNIT_MS[match[2] as keyof typeof UNIT_MS];
}

export const daysToMs = (days: number): number => days * UNIT_MS.d;
