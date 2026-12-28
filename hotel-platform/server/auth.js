import jwt from 'jsonwebtoken';
import { randomBytes, createHash } from 'node:crypto';
import { config } from './config.js';
import { HttpError } from './errors.js';
import { query } from './db.js';

const REFRESH_DAYS = 7;
const hash = (t) => createHash('sha256').update(t).digest('hex');
export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

const cookieOptions = () => ({ httpOnly: true, secure: config().prod, sameSite: 'strict', path: '/api/auth' });

export async function issueSession(res, user) {
  const refresh = randomBytes(32).toString('hex');
  await query(`INSERT INTO refresh_tokens(token_hash, user_id, expires_at) VALUES($1,$2, now() + make_interval(days => $3))`,
    [hash(refresh), user.id, REFRESH_DAYS]);
  res.cookie('refresh', refresh, { ...cookieOptions(), maxAge: REFRESH_DAYS * 864e5 });
  const accessToken = jwt.sign({ sub: String(user.id), role: user.role }, config().jwtSecret, { expiresIn: '15m' });
  return { accessToken, user: publicUser(user) };
}

// Rotation: a refresh token works exactly once.
export async function consumeRefresh(token) {
  if (!token) return null;
  const rows = await query(
    `DELETE FROM refresh_tokens r USING users u WHERE r.token_hash=$1 AND u.id=r.user_id
     RETURNING u.id, u.name, u.email, u.role, r.expires_at > now() AS valid`, [hash(token)]);
  return rows[0]?.valid ? rows[0] : null;
}
export const clearCookie = (res) => res.clearCookie('refresh', cookieOptions());

export function requireAuth(req, _res, next) {
  const token = req.get('authorization')?.replace(/^Bearer /, '');
  try {
    const p = jwt.verify(token || '', config().jwtSecret, { algorithms: ['HS256'] });
    req.user = { id: Number(p.sub), role: p.role };
    next();
  } catch {
    next(new HttpError(401, 'Please log in'));
  }
}
export const requireAdmin = [requireAuth, (req, _res, next) =>
  next(req.user.role === 'admin' ? undefined : new HttpError(403, 'Admins only'))];
