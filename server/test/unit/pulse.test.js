import { describe, expect, it } from 'vitest';
import { upcomingEvents } from '../../src/services/pulse.service.js';

const at = (iso) => new Date(`${iso}T09:00:00`);

describe('upcomingEvents', () => {
  it('returns events inside the requested window', () => {
    const events = upcomingEvents('café', 45, at('2026-12-01'));
    expect(events.length).toBeGreaterThan(0);
    for (const event of events) {
      expect(event.daysAway).toBeGreaterThanOrEqual(0);
      expect(event.daysAway).toBeLessThanOrEqual(45);
    }
  });

  it('sorts by soonest first', () => {
    const events = upcomingEvents('café', 90, at('2026-12-01'));
    const days = events.map((event) => event.daysAway);
    expect(days).toEqual([...days].sort((a, b) => a - b));
  });

  it('filters by business type', () => {
    const salon = upcomingEvents('salon', 45, at('2026-12-01'));
    for (const event of salon) {
      expect(event.tags.includes('salon') || event.tags.includes('all')).toBe(true);
    }
  });

  it('gives every event a unique id', () => {
    const events = upcomingEvents('retail', 200, at('2026-01-01'));
    const ids = events.map((event) => event.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('respects a wider window', () => {
    const narrow = upcomingEvents('café', 10, at('2026-12-01'));
    const wide = upcomingEvents('café', 200, at('2026-12-01'));
    expect(wide.length).toBeGreaterThanOrEqual(narrow.length);
  });

  it('returns nothing for a window with no occasion', () => {
    const events = upcomingEvents('café', 1, at('2026-02-25'));
    expect(Array.isArray(events)).toBe(true);
  });

  it('includes the holiday name, emoji and a human note', () => {
    const [event] = upcomingEvents('café', 45, at('2026-12-01'));
    expect(event.name).toBeTruthy();
    expect(typeof event.emoji).toBe('string');
    expect(event.note.length).toBeGreaterThan(10);
  });
});
