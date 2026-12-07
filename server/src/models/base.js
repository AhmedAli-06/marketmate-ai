import { db } from '../config/db.js';

const now = () => new Date().toISOString();

function encode(value) {
  if (value === undefined || value === null) return null;
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'boolean') return value ? 1 : 0;
  return value;
}

function decodeRow(row, jsonFields) {
  if (!row) return null;
  const out = { ...row };
  for (const field of jsonFields) {
    if (typeof out[field] === 'string') {
      try {
        out[field] = JSON.parse(out[field]);
      } catch {
        out[field] = null;
      }
    }
  }
  return out;
}

export function makeRepo(table, jsonFields = []) {
  const decode = (row) => decodeRow(row, jsonFields);

  function whereClause(where = {}) {
    const keys = Object.keys(where).filter((k) => where[k] !== undefined);
    if (!keys.length) return { sql: '', values: [] };
    return {
      sql: ` WHERE ${keys.map((k) => `${k} = ?`).join(' AND ')}`,
      values: keys.map((k) => encode(where[k])),
    };
  }

  return {
    insert(data) {
      const doc = { id: data.id || crypto.randomUUID(), ...data };
      doc.createdAt ||= now();
      doc.updatedAt ||= now();
      const keys = Object.keys(doc).filter((k) => doc[k] !== undefined);
      const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`;
      db.prepare(sql).run(...keys.map((k) => encode(doc[k])));
      return this.findById(doc.id);
    },

    findById(id) {
      return decode(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id));
    },

    findOne(where) {
      const { sql, values } = whereClause(where);
      return decode(db.prepare(`SELECT * FROM ${table}${sql} LIMIT 1`).get(...values));
    },

    findMany(where = {}, { orderBy = 'createdAt DESC', limit, offset } = {}) {
      const { sql, values } = whereClause(where);
      // LIMIT/OFFSET are coerced to integers so they can never carry SQL text.
      const limitSql = limit ? ` LIMIT ${Math.max(0, Math.floor(Number(limit)))}` : '';
      const offsetSql = offset ? ` OFFSET ${Math.max(0, Math.floor(Number(offset)))}` : '';
      return db
        .prepare(`SELECT * FROM ${table}${sql} ORDER BY ${orderBy}${limitSql}${offsetSql}`)
        .all(...values)
        .map(decode);
    },

    count(where = {}) {
      const { sql, values } = whereClause(where);
      return db.prepare(`SELECT COUNT(*) AS n FROM ${table}${sql}`).get(...values).n;
    },

    update(id, patch) {
      const keys = Object.keys(patch).filter((k) => patch[k] !== undefined);
      if (!keys.length) return this.findById(id);
      const values = keys.map((k) => encode(patch[k]));
      db.prepare(`UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(', ')}, updatedAt = ? WHERE id = ?`).run(
        ...values,
        now(),
        id
      );
      return this.findById(id);
    },

    remove(id) {
      return db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id).changes;
    },

    clear() {
      db.exec(`DELETE FROM ${table}`);
    },
  };
}
