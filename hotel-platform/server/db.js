import pg from 'pg';
import { config } from './config.js';

pg.types.setTypeParser(1082, (v) => v); // DATE stays 'YYYY-MM-DD'
pg.types.setTypeParser(1700, Number);
pg.types.setTypeParser(20, Number);

let pool;
export function getPool() {
  if (!pool) {
    const { databaseUrl } = config();
    if (!databaseUrl) throw new Error('DATABASE_URL is not set');
    pool = new pg.Pool({ connectionString: databaseUrl, max: 5 });
  }
  return pool;
}
export const query = async (sql, params) => (await getPool().query(sql, params)).rows;
export const one = async (sql, params) => (await query(sql, params))[0];
export async function tx(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
export const closePool = async () => { await pool?.end(); pool = undefined; };
