import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import auth from './routes/auth.js';
import hotels from './routes/hotels.js';
import bookings from './routes/bookings.js';
import admin from './routes/admin.js';
import { log } from './log.js';
import { query } from './db.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => log('request', { method: req.method, path: req.path, status: res.statusCode, ms: Date.now() - start }));
  next();
});

app.get('/api/health', async (_req, res) => { await query('SELECT 1'); res.json({ ok: true }); });
app.use('/api/auth', auth);
app.use('/api', hotels, bookings, admin);
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// Every error leaves in the same shape: { error, details? }
app.use((err, _req, res, _next) => {
  let status = err.status || 500, message = err.message;
  if (err instanceof multer.MulterError) { status = 400; message = 'File too large (max 2 MB)'; }
  else if (err.code === '23505') { status = 409; message = 'That record already exists'; }
  else if (err.code === '23503') { status = 409; message = 'This record is linked to other data'; }
  if (status >= 500) { log('error', { message: err.message }); message = 'Something went wrong'; }
  res.status(status).json({ error: message, ...(err.details && { details: err.details }) });
});
export default app;
