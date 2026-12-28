import { Router } from 'express';
import { waitUntil } from '@vercel/functions';
import { bookingSchema, enquirySchema, statusSchema } from '../../shared/schemas.js';
import { query, one, tx } from '../db.js';
import { parse, intParam, HttpError } from '../errors.js';
import { requireAuth, requireAdmin } from '../auth.js';
import { enqueue, runJobs } from '../services/jobs.js';
import { nightsBetween } from '../services/metrics.js';
import { log } from '../log.js';

const router = Router();
const today = () => new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10); // India time
const drain = () => waitUntil(runJobs().catch((e) => log('job.runner_failed', { message: e.message })));
const SELECT = `SELECT b.*, r.name AS room_name, h.name AS hotel_name, h.city
  FROM bookings b JOIN room_types r ON r.id=b.room_type_id JOIN hotels h ON h.id=r.hotel_id`;

router.post('/bookings', requireAuth, async (req, res) => {
  const d = parse(bookingSchema, req.body);
  if (d.checkIn < today()) throw new HttpError(400, 'Check-in cannot be in the past');
  const { booking, user } = await tx(async (db) => {
    // Row lock: two people cannot take the last room at the same time.
    const room = (await db.query('SELECT * FROM room_types WHERE id=$1 FOR UPDATE', [d.roomTypeId])).rows[0];
    if (!room) throw new HttpError(404, 'Room not found');
    if (d.guests > room.capacity * d.rooms) throw new HttpError(400, 'Too many guests for this room');
    // Count the busiest single night, not every booking that touches the range.
    const { rows } = await db.query(
      `SELECT COALESCE(MAX(used),0)::int AS used FROM (
         SELECT SUM(b.rooms) AS used FROM generate_series($2::date, $3::date - 1, '1 day') night
         JOIN bookings b ON b.room_type_id=$1 AND b.status<>'cancelled' AND b.check_in<=night AND b.check_out>night
         GROUP BY night) x`, [d.roomTypeId, d.checkIn, d.checkOut]);
    if (rows[0].used + d.rooms > room.total_rooms) throw new HttpError(409, 'No rooms left for those dates');
    const user = (await db.query('SELECT name, email FROM users WHERE id=$1', [req.user.id])).rows[0];
    if (!user) throw new HttpError(401, 'Please log in');
    const amount = room.price_inr * nightsBetween(d.checkIn, d.checkOut) * d.rooms;
    const booking = (await db.query(
      `INSERT INTO bookings(user_id,room_type_id,guest_name,check_in,check_out,guests,rooms,amount_inr)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, d.roomTypeId, user.name, d.checkIn, d.checkOut, d.guests, d.rooms, amount])).rows[0];
    return { booking, user };
  });
  await enqueue('email', { to: user.email, subject: `Booking #${booking.id} confirmed`,
    text: `Hi ${user.name}, your stay from ${booking.check_in} to ${booking.check_out} is confirmed. Total: INR ${booking.amount_inr}.` });
  drain();
  log('booking.created', { id: booking.id });
  res.status(201).json(booking);
});

router.get('/bookings', requireAuth, async (req, res) => {
  res.json(await query(`${SELECT} WHERE b.user_id=$1 ORDER BY b.check_in DESC`, [req.user.id]));
});

// Guests may only cancel their own future booking; front desk may set any status.
router.patch('/bookings/:id', requireAuth, async (req, res) => {
  const id = intParam(req.params.id);
  const { status } = parse(statusSchema, req.body);
  const b = await one('SELECT * FROM bookings WHERE id=$1', [id]);
  const admin = req.user.role === 'admin';
  if (!b || (!admin && b.user_id !== req.user.id)) throw new HttpError(404, 'Booking not found');
  if (!admin && (status !== 'cancelled' || b.status !== 'confirmed' || b.check_in <= today())) {
    throw new HttpError(403, 'This booking can no longer be cancelled online');
  }
  if (b.status === 'cancelled' && status !== 'cancelled') throw new HttpError(409, 'Cancelled bookings cannot be reopened');
  log('booking.status', { id, status });
  res.json(await one('UPDATE bookings SET status=$1 WHERE id=$2 RETURNING *', [status, id]));
});
router.delete('/bookings/:id', requireAdmin, async (req, res) => {
  if (!(await one('DELETE FROM bookings WHERE id=$1 RETURNING id', [intParam(req.params.id)]))) throw new HttpError(404, 'Booking not found');
  res.status(204).end();
});

router.post('/enquiries', async (req, res) => {
  const d = parse(enquirySchema, req.body);
  const row = await one(`INSERT INTO enquiries(hotel_id,name,email,phone,message) VALUES($1,$2,$3,$4,$5) RETURNING id`,
    [d.hotelId ?? null, d.name, d.email, d.phone, d.message]);
  if (process.env.ADMIN_EMAIL) {
    await enqueue('email', { to: process.env.ADMIN_EMAIL, subject: `New enquiry #${row.id}`, text: `${d.name} (${d.email}): ${d.message}` });
    drain();
  }
  log('enquiry.created', { id: row.id });
  res.status(201).json(row);
});
export default router;
