import { describe, expect, it } from 'vitest';
import {
  addDaysInput,
  clamp,
  compactNumber,
  dateLabel,
  dayMonth,
  inr,
  percent,
  statusTone,
  todayInput,
} from './format.js';

describe('currency and number formatting', () => {
  it('formats rupees without decimals', () => {
    expect(inr(1200)).toBe('₹1,200');
  });

  it('formats thousands compactly', () => {
    expect(compactNumber(1500)).toBe('1.5K');
  });

  it('treats junk input as zero currency', () => {
    expect(inr('abc')).toBe('₹0');
    expect(inr(null)).toBe('₹0');
  });

  it('formats a fraction as a percentage', () => {
    expect(percent(0.1234)).toBe('12.3%');
    expect(percent(0.5, 0)).toBe('50%');
  });

  it('clamps a number into a range', () => {
    expect(clamp(120, 0, 100)).toBe(100);
    expect(clamp(-2, 0, 100)).toBe(0);
    expect(clamp(42, 0, 100)).toBe(42);
  });
});

describe('date helpers', () => {
  it('formats a date label', () => {
    expect(dateLabel('2026-12-07')).toMatch(/7 Dec 2026/);
  });

  it('falls back to a dash for invalid dates', () => {
    expect(dateLabel('nope')).toBe('—');
    expect(dateLabel(null)).toBe('—');
  });

  it('formats a short day and month', () => {
    expect(dayMonth('2026-12-07')).toBe('7 Dec');
  });

  it('returns an ISO date for today', () => {
    expect(todayInput()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('adds days to today', () => {
    const future = new Date(addDaysInput(7));
    const now = new Date(todayInput());
    const diffDays = Math.round((future - now) / 86400000);
    expect(diffDays).toBe(7);
  });
});

describe('statusTone', () => {
  it('maps known statuses to badge tones', () => {
    expect(statusTone('active')).toBe('good');
    expect(statusTone('completed')).toBe('info');
    expect(statusTone('draft')).toBe('neutral');
  });

  it('defaults unknown statuses to neutral', () => {
    expect(statusTone('mystery')).toBe('neutral');
  });
});
