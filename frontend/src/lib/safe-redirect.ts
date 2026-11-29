export const DEFAULT_AFTER_LOGIN = '/dashboard';

const MAX_PATH_LENGTH = 2048;

/**
 * Open-redirect guard for the `?next=` parameter: only a same-origin path is accepted
 * (one leading `/`, never `//` or `/\`), anything else falls back to the dashboard.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || next.length > MAX_PATH_LENGTH) return DEFAULT_AFTER_LOGIN;
  if (!next.startsWith('/') || /^\/[/\\]/.test(next)) return DEFAULT_AFTER_LOGIN;
  if (/[\u0000-\u001f]/.test(next)) return DEFAULT_AFTER_LOGIN;
  return next;
}
