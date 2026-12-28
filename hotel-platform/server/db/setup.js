// Creates tables, seeds an empty database and creates the admin from environment variables.
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { tx, closePool } from '../db.js';
import { config } from '../config.js';
import { seed } from './seed.js';

export async function setup({ reset = false } = {}) {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await tx(async (db) => {
    await db.query('SELECT pg_advisory_xact_lock(727274)');
    if (reset) await db.query('DROP TABLE IF EXISTS jobs, import_issues, enquiries, reviews, bookings, room_types, images, hotels, refresh_tokens, users CASCADE');
    await db.query(schema);
    const { rows } = await db.query('SELECT count(*)::int AS n FROM hotels');
    if (rows[0].n === 0) await seed(db);
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (ADMIN_EMAIL && ADMIN_PASSWORD) {
      if (ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD must be 8+ characters');
      await db.query(
        `INSERT INTO users(name,email,password_hash,role) VALUES('Front Desk Admin',$1,$2,'admin') ON CONFLICT (email) DO NOTHING`,
        [ADMIN_EMAIL.trim().toLowerCase(), await bcrypt.hash(ADMIN_PASSWORD, 12)]);
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (!config().databaseUrl) {
    console.warn('DATABASE_URL not set: skipping database setup');
  } else {
    await setup();
    await closePool();
    console.log('Database ready');
  }
}
