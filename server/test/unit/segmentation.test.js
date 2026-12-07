import { describe, expect, it } from 'vitest';
import { SEGMENT_NAMES, daysSince, summarizeSegments, tagCustomers } from '../../src/services/segmentation.service.js';

const daysBack = (n) => new Date(Date.now() - n * 86400000).toISOString();

describe('daysSince', () => {
  it('returns a large sentinel when the date is missing', () => {
    expect(daysSince(null)).toBe(9999);
  });

  it('counts whole days into the past', () => {
    expect(daysSince(daysBack(10))).toBe(10);
  });
});

describe('tagCustomers', () => {
  const rows = [
    { id: 'a', name: 'A', totalSpent: 9000, orderCount: 10, lastOrderAt: daysBack(2) },
    { id: 'b', name: 'B', totalSpent: 5000, orderCount: 6, lastOrderAt: daysBack(5) },
    { id: 'c', name: 'C', totalSpent: 300, orderCount: 2, lastOrderAt: daysBack(90) },
    { id: 'd', name: 'D', totalSpent: 150, orderCount: 1, lastOrderAt: daysBack(3) },
    { id: 'e', name: 'E', totalSpent: 80, orderCount: 1, lastOrderAt: daysBack(60) },
  ];

  it('keeps every customer and adds a segment tag', () => {
    const tagged = tagCustomers(rows);
    expect(tagged).toHaveLength(rows.length);
    for (const customer of tagged) expect(SEGMENT_NAMES).toContain(customer.segmentTag);
  });

  it('marks the top 20% of spenders as high-value', () => {
    const tagged = tagCustomers(rows);
    expect(tagged.find((c) => c.id === 'a').segmentTag).toBe('High-value');
  });

  it('marks frequent buyers as loyal', () => {
    expect(tagCustomers(rows).find((c) => c.id === 'b').segmentTag).toBe('Loyal');
  });

  it('marks quiet customers as at-risk', () => {
    expect(tagCustomers(rows).find((c) => c.id === 'e').segmentTag).toBe('At-risk');
  });

  it('marks fresh single orders as new', () => {
    expect(tagCustomers(rows).find((c) => c.id === 'd').segmentTag).toBe('New');
  });

  it('does not mutate the input rows', () => {
    const snapshot = JSON.stringify(rows);
    tagCustomers(rows);
    expect(JSON.stringify(rows)).toBe(snapshot);
  });
});

describe('summarizeSegments', () => {
  const tagged = tagCustomers([
    { id: 'a', totalSpent: 9000, orderCount: 10, lastOrderAt: daysBack(2) },
    { id: 'b', totalSpent: 1000, orderCount: 1, lastOrderAt: daysBack(3) },
    { id: 'c', totalSpent: 500, orderCount: 1, lastOrderAt: daysBack(80) },
  ]);

  it('returns one row per known segment', () => {
    const summary = summarizeSegments(tagged);
    expect(summary.map((row) => row.name)).toEqual(SEGMENT_NAMES);
  });

  it('keeps customer percentages at 100', () => {
    const summary = summarizeSegments(tagged);
    const total = summary.reduce((acc, row) => acc + row.percentCustomers, 0);
    expect(total).toBeCloseTo(100, 0);
  });

  it('keeps revenue percentages at 100 when revenue exists', () => {
    const summary = summarizeSegments(tagged);
    const total = summary.reduce((acc, row) => acc + row.percentRevenue, 0);
    expect(total).toBeCloseTo(100, 0);
  });

  it('survives an empty customer list', () => {
    const summary = summarizeSegments([]);
    expect(summary).toHaveLength(SEGMENT_NAMES.length);
    for (const row of summary) expect(row.count).toBe(0);
  });
});
