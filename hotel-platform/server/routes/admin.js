import { Router } from 'express';
import { query, one } from '../db.js';
import { requireAdmin } from '../auth.js';
import { intParam, HttpError } from '../errors.js';
import { computeMetrics } from '../services/metrics.js';
import { runJobs } from '../services/jobs.js';

const router = Router();
router.use('/admin', requireAdmin);

router.get('/admin/dashboard', async (req, res) => {
  const iso = (d) => new Date(d).toISOString().slice(0, 10);
  const valid = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
  const to = req.query.to ?? iso(Date.now());
  const from = req.query.from ?? iso(Date.now() - 30 * 864e5);
  if (!valid(from) || !valid(to) || !(to > from)) throw new HttpError(400, 'Choose a valid date range');
  const hotels = await query(`SELECT h.id, h.city, COALESCE(SUM(r.total_rooms),0)::int AS total_rooms
    FROM hotels h LEFT JOIN room_types r ON r.hotel_id=h.id GROUP BY h.id ORDER BY h.id`);
  const bookings = await query(`SELECT b.*, r.hotel_id FROM bookings b JOIN room_types r ON r.id=b.room_type_id
    WHERE b.check_in < $2 AND b.check_out > $1`, [from, to]);
  res.json({
    overall: computeMetrics({ bookings, totalRooms: hotels.reduce((n, h) => n + h.total_rooms, 0), from, to }),
    hotels: hotels.map((h) => ({ id: h.id, city: h.city,
      ...computeMetrics({ bookings: bookings.filter((b) => b.hotel_id === h.id), totalRooms: h.total_rooms, from, to }) }))
  });
});

router.get('/admin/bookings', async (_req, res) => {
  res.json(await query(`SELECT b.id, b.guest_name, b.check_in, b.check_out, b.status, b.amount_inr, r.name AS room_name, h.city
    FROM bookings b JOIN room_types r ON r.id=b.room_type_id JOIN hotels h ON h.id=r.hotel_id
    ORDER BY b.created_at DESC, b.id DESC LIMIT 100`));
});
router.get('/admin/enquiries', async (_req, res) => res.json(await query('SELECT * FROM enquiries ORDER BY id DESC LIMIT 100')));
router.patch('/admin/enquiries/:id', async (req, res) => {
  const row = await one('UPDATE enquiries SET handled=true WHERE id=$1 RETURNING *', [intParam(req.params.id)]);
  if (!row) throw new HttpError(404, 'Enquiry not found');
  res.json(row);
});
router.get('/admin/import-issues', async (_req, res) => res.json(await query('SELECT * FROM import_issues ORDER BY id')));
router.post('/admin/jobs/run', async (_req, res) => res.json({ processed: await runJobs(20) }));
export default router;
