/**
 * Wall-clock helpers for a place (spec 3.4). timezone=auto returns local ISO strings without an
 * offset: never parse them with new Date(str) (that would use the browser's time zone).
 */
export const nowLocal = (utcOffsetSeconds: number, nowMs = Date.now()): string =>
  new Date(nowMs + utcOffsetSeconds * 1000).toISOString().slice(0, 16);

export const hourKey = (local: string): string => `${local.slice(0, 13)}:00`;
export const indexOfHour = (times: readonly string[], local: string): number =>
  times.indexOf(hourKey(local));
export const dateOf = (local: string): string => local.slice(0, 10);

/** Add whole days to a YYYY-MM-DD date using UTC arithmetic only. */
export const addDays = (date: string, days: number): string => {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

/** "Updated HH:mm (place time)" text pieces. */
export const timeOf = (local: string): string => local.slice(11, 16);
