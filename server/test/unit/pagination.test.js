import { describe, expect, it } from 'vitest';
import { pagination, setPaginationHeaders } from '../../src/utils/pagination.js';

describe('pagination', () => {
  it('applies the defaults when nothing is requested', () => {
    expect(pagination({})).toEqual({ limit: 200, offset: 0 });
  });

  it('reads limit and offset from the query string', () => {
    expect(pagination({ limit: '25', offset: '50' })).toEqual({ limit: 25, offset: 50 });
  });

  it('caps the limit at the maximum page size', () => {
    expect(pagination({ limit: '100000' }).limit).toBe(500);
  });

  it('ignores junk values', () => {
    expect(pagination({ limit: 'abc', offset: '-10' })).toEqual({ limit: 200, offset: 0 });
  });

  it('rounds fractional values down', () => {
    expect(pagination({ limit: '10.9', offset: '3.9' })).toEqual({ limit: 10, offset: 3 });
  });

  it('honours a custom default and cap', () => {
    expect(pagination({}, { defaultLimit: 20, maxLimit: 40 })).toEqual({ limit: 20, offset: 0 });
    expect(pagination({ limit: 100 }, { defaultLimit: 20, maxLimit: 40 }).limit).toBe(40);
  });

  it('writes paging headers', () => {
    const res = {
      headers: {},
      setHeader(name, value) {
        this.headers[name] = value;
      },
    };
    setPaginationHeaders(res, { total: 42, limit: 10, offset: 20 });
    expect(res.headers['X-Total-Count']).toBe('42');
    expect(res.headers['X-Page-Limit']).toBe('10');
    expect(res.headers['X-Page-Offset']).toBe('20');
    expect(res.headers['Access-Control-Expose-Headers']).toContain('X-Total-Count');
  });
});
