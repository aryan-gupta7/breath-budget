import { describe, expect, it } from 'vitest';
import { addDays, dateOf, hourKey, indexOfHour, nowLocal, timeOf } from './localTime.js';

describe('place wall-clock time', () => {
  it('converts a UTC instant to the place time, whatever the browser time zone', () => {
    expect(nowLocal(19800, Date.UTC(2026, 10, 28, 19, 0))).toBe('2026-11-29T00:30');
    expect(nowLocal(19800, Date.UTC(2026, 10, 28, 4, 30))).toBe('2026-11-28T10:00');
    expect(nowLocal(-18000, Date.UTC(2026, 10, 28, 3, 0))).toBe('2026-11-27T22:00');
  });
  it('finds the hour index and slices dates', () => {
    const times = ['2026-11-28T09:00', '2026-11-28T10:00'];
    expect(indexOfHour(times, '2026-11-28T10:45')).toBe(1);
    expect(indexOfHour(times, '2026-11-29T10:00')).toBe(-1);
    expect(hourKey('2026-11-28T10:45')).toBe('2026-11-28T10:00');
    expect(dateOf('2026-11-28T10:45')).toBe('2026-11-28');
    expect(timeOf('2026-11-28T10:45')).toBe('10:45');
  });
  it('adds days across month ends', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});
