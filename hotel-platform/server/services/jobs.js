// Small database-backed job queue for slow tasks (email).
import { query } from '../db.js';
import { log } from '../log.js';

export const enqueue = (type, payload) => query('INSERT INTO jobs(type, payload) VALUES($1,$2)', [type, payload]);

export async function sendEmail({ to, subject, text }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) { log('email.skipped', { subject, reason: 'RESEND_API_KEY not set' }); return 'skipped'; }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'onboarding@resend.dev', to, subject, text })
  });
  if (!res.ok) throw new Error(`Email provider returned ${res.status}`);
  return 'sent';
}
const handlers = { email: sendEmail };

export async function runJobs(limit = 5) {
  // SKIP LOCKED lets many instances share the queue without sending twice.
  const jobs = await query(
    `UPDATE jobs SET status='running', attempts=attempts+1, updated_at=now() WHERE id IN (
       SELECT id FROM jobs WHERE status='queued' OR (status='running' AND updated_at < now() - interval '5 minutes')
       ORDER BY id LIMIT $1 FOR UPDATE SKIP LOCKED) RETURNING *`, [limit]);
  for (const job of jobs) {
    try {
      const result = await handlers[job.type](job.payload);
      await query('UPDATE jobs SET status=$2, updated_at=now() WHERE id=$1', [job.id, result === 'skipped' ? 'skipped' : 'done']);
    } catch (e) {
      log('job.failed', { id: job.id, message: e.message });
      await query(`UPDATE jobs SET status = CASE WHEN attempts >= 3 THEN 'failed' ELSE 'queued' END, updated_at=now() WHERE id=$1`, [job.id]);
    }
  }
  return jobs.length;
}
