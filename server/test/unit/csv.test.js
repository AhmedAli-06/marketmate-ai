import { describe, expect, it } from 'vitest';
import { parseCsv } from '../../src/utils/csv.js';

describe('parseCsv', () => {
  it('maps headers to row objects', () => {
    const rows = parseCsv('name,phone\nAsha,9000000001\nRavi,9000000002');
    expect(rows).toEqual([
      { name: 'Asha', phone: '9000000001' },
      { name: 'Ravi', phone: '9000000002' },
    ]);
  });

  it('handles quoted fields that contain commas', () => {
    const rows = parseCsv('name,note\n"Asha, R.","Loves cold coffee, no sugar"');
    expect(rows[0]).toEqual({ name: 'Asha, R.', note: 'Loves cold coffee, no sugar' });
  });

  it('unescapes doubled quotes', () => {
    const rows = parseCsv('name\n"He said ""hi"""');
    expect(rows[0].name).toBe('He said "hi"');
  });

  it('normalises CRLF line endings', () => {
    const rows = parseCsv('name\r\nAsha\r\nRavi\r\n');
    expect(rows.map((row) => row.name)).toEqual(['Asha', 'Ravi']);
  });

  it('skips completely blank lines', () => {
    const rows = parseCsv('name\nAsha\n\n   \nRavi\n');
    expect(rows).toHaveLength(2);
  });

  it('returns an empty array for empty input', () => {
    expect(parseCsv('')).toEqual([]);
  });

  it('pads missing trailing columns with empty strings', () => {
    const rows = parseCsv('name,phone,email\nAsha,9000000001');
    expect(rows[0]).toEqual({ name: 'Asha', phone: '9000000001', email: '' });
  });

  it('trims header and value whitespace', () => {
    const rows = parseCsv('  name , phone \n Asha , 9000000001 ');
    expect(rows[0]).toEqual({ name: 'Asha', phone: '9000000001' });
  });
});
