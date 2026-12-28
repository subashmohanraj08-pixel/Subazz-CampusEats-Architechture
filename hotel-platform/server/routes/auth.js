import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { signupSchema, loginSchema } from '../../shared/schemas.js';
import { one } from '../db.js';
import { parse, HttpError } from '../errors.js';
import { issueSession, consumeRefresh, clearCookie } from '../auth.js';
import { log } from '../log.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60e3, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test', message: { error: 'Too many attempts, try again later' } });

router.post('/signup', limiter, async (req, res) => {
  const d = parse(signupSchema, req.body);
  const user = await one(
    `INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING *`,
    [d.name, d.email, await bcrypt.hash(d.password, 12)]);
  if (!user) throw new HttpError(409, 'That email is already registered');
  log('auth.signup', { userId: user.id });
  res.status(201).json(await issueSession(res, user));
});

router.post('/login', limiter, async (req, res) => {
  const d = parse(loginSchema, req.body);
  const user = await one('SELECT * FROM users WHERE email=$1', [d.email]);
  if (!user || !(await bcrypt.compare(d.password, user.password_hash))) {
    log('auth.login_failed');
    throw new HttpError(401, 'Wrong email or password');
  }
  log('auth.login', { userId: user.id });
  res.json(await issueSession(res, user));
});

router.post('/refresh', async (req, res) => {
  const user = await consumeRefresh(req.cookies.refresh);
  if (!user) { clearCookie(res); throw new HttpError(401, 'Session expired'); }
  res.json(await issueSession(res, user));
});

router.post('/logout', async (req, res) => {
  await consumeRefresh(req.cookies.refresh);
  clearCookie(res);
  res.status(204).end();
});
export default router;
