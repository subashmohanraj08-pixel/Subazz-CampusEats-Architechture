import { Router } from 'express';
import multer from 'multer';
import { hotelSchema, roomSchema, reviewSchema } from '../../shared/schemas.js';
import { query, one, tx } from '../db.js';
import { parse, intParam, HttpError } from '../errors.js';
import { requireAuth, requireAdmin } from '../auth.js';
import { log } from '../log.js';

const router = Router();
const found = (row, what) => { if (!row) throw new HttpError(404, `${what} not found`); return row; };

// Search with filters: text, state, terrain, max price, guests and free dates.
router.get('/hotels', async (req, res) => {
  const { q, state, terrain, maxPrice, guests, checkIn, checkOut, sort } = req.query;
  const params = [], where = [], room = ['r.hotel_id = h.id'];
  const p = (v) => `$${params.push(v)}`;
  const str = (v) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 60) : null);
  const num = (v) => (Number(str(v)) > 0 ? Number(str(v)) : null);
  if (str(q)) { const x = p(`%${str(q).replace(/[%_\\]/g, '\\$&')}%`); where.push(`(h.name ILIKE ${x} OR h.city ILIKE ${x} OR h.state ILIKE ${x})`); }
  if (str(state)) where.push(`h.state = ${p(str(state))}`);
  if (str(terrain)) where.push(`h.terrain = ${p(str(terrain))}`);
  if (num(maxPrice)) room.push(`r.price_inr <= ${p(num(maxPrice))}`);
  if (num(guests)) room.push(`r.capacity >= ${p(Math.floor(num(guests)))}`);
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (str(checkIn) || str(checkOut)) {
    if (!iso.test(checkIn) || !iso.test(checkOut) || !(checkOut > checkIn) || Number.isNaN(Date.parse(checkIn)) || Number.isNaN(Date.parse(checkOut))) {
      throw new HttpError(400, 'Check-out must be after check-in');
    }
    room.push(`r.total_rooms > (SELECT COALESCE(SUM(b.rooms),0) FROM bookings b WHERE b.room_type_id=r.id
      AND b.status <> 'cancelled' AND b.check_in < ${p(checkOut)} AND b.check_out > ${p(checkIn)})`);
  }
  where.push(`EXISTS (SELECT 1 FROM room_types r WHERE ${room.join(' AND ')})`);
  const order = { price: 'from_price', rating: 'rating DESC NULLS LAST' }[sort] || 'h.id';
  res.json(await query(
    `SELECT h.*, (SELECT MIN(price_inr) FROM room_types WHERE hotel_id=h.id) AS from_price,
       (SELECT ROUND(AVG(rating),1) FROM reviews WHERE hotel_id=h.id) AS rating
     FROM hotels h WHERE ${where.join(' AND ')} ORDER BY ${order}`, params));
});

router.get('/hotels/:id', async (req, res) => {
  const id = intParam(req.params.id);
  const hotel = found(await one('SELECT * FROM hotels WHERE id=$1', [id]), 'Hotel');
  hotel.rooms = await query('SELECT * FROM room_types WHERE hotel_id=$1 ORDER BY price_inr', [id]);
  hotel.reviews = await query('SELECT id, guest_name, rating, comment FROM reviews WHERE hotel_id=$1 ORDER BY id DESC LIMIT 10', [id]);
  res.json(hotel);
});

const hotelValues = (d) => [d.name, d.city, d.state, d.terrain, d.description, d.latitude, d.longitude];

router.post('/hotels', requireAdmin, async (req, res) => {
  const row = await one(`INSERT INTO hotels(name,city,state,terrain,description,latitude,longitude)
    VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`, hotelValues(parse(hotelSchema, req.body)));
  log('hotel.created', { id: row.id });
  res.status(201).json(row);
});
router.put('/hotels/:id', requireAdmin, async (req, res) => {
  const row = await one(`UPDATE hotels SET name=$1,city=$2,state=$3,terrain=$4,description=$5,latitude=$6,longitude=$7
    WHERE id=$8 RETURNING *`, [...hotelValues(parse(hotelSchema, req.body)), intParam(req.params.id)]);
  res.json(found(row, 'Hotel'));
});
router.delete('/hotels/:id', requireAdmin, async (req, res) => {
  found(await one('DELETE FROM hotels WHERE id=$1 RETURNING id', [intParam(req.params.id)]), 'Hotel');
  log('hotel.deleted', { id: req.params.id });
  res.status(204).end();
});

router.post('/rooms', requireAdmin, async (req, res) => {
  const d = parse(roomSchema, req.body);
  res.status(201).json(await one(`INSERT INTO room_types(hotel_id,name,price_inr,capacity,total_rooms)
    VALUES($1,$2,$3,$4,$5) RETURNING *`, [d.hotelId, d.name, d.priceInr, d.capacity, d.totalRooms]));
});
router.put('/rooms/:id', requireAdmin, async (req, res) => {
  const d = parse(roomSchema, req.body);
  const row = await one(`UPDATE room_types SET name=$1,price_inr=$2,capacity=$3,total_rooms=$4
    WHERE id=$5 AND hotel_id=$6 RETURNING *`, [d.name, d.priceInr, d.capacity, d.totalRooms, intParam(req.params.id), d.hotelId]);
  res.json(found(row, 'Room'));
});
router.delete('/rooms/:id', requireAdmin, async (req, res) => {
  found(await one('DELETE FROM room_types WHERE id=$1 RETURNING id', [intParam(req.params.id)]), 'Room');
  res.status(204).end();
});

router.post('/hotels/:id/reviews', requireAuth, async (req, res) => {
  const hotelId = intParam(req.params.id);
  const d = parse(reviewSchema, req.body);
  const stayed = await one(`SELECT 1 FROM bookings b JOIN room_types r ON r.id=b.room_type_id
    WHERE b.user_id=$1 AND r.hotel_id=$2 AND b.status='checked_out'`, [req.user.id, hotelId]);
  if (!stayed) throw new HttpError(403, 'You can review a hotel after your stay');
  res.status(201).json(await one(`INSERT INTO reviews(hotel_id,user_id,guest_name,rating,comment)
    SELECT $1,id,name,$3,$4 FROM users WHERE id=$2 RETURNING id, guest_name, rating, comment`,
  [hotelId, req.user.id, d.rating, d.comment]));
});

// Image upload: 2 MB, type checked from the file's own bytes, not the client's label.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024, files: 1 } });
export function sniffImage(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}
router.post('/hotels/:id/image', requireAdmin, upload.single('image'), async (req, res) => {
  const hotelId = intParam(req.params.id);
  const mime = req.file && sniffImage(req.file.buffer);
  if (!mime) throw new HttpError(400, 'Upload a JPG, PNG or WebP image');
  const imageId = await tx(async (db) => {
    const h = await db.query('SELECT id FROM hotels WHERE id=$1 FOR UPDATE', [hotelId]);
    found(h.rows[0], 'Hotel');
    await db.query('DELETE FROM images WHERE hotel_id=$1', [hotelId]);
    const { rows } = await db.query('INSERT INTO images(hotel_id,mime,data) VALUES($1,$2,$3) RETURNING id', [hotelId, mime, req.file.buffer]);
    await db.query('UPDATE hotels SET image_id=$1 WHERE id=$2', [rows[0].id, hotelId]);
    return rows[0].id;
  });
  log('image.uploaded', { hotelId, imageId });
  res.status(201).json({ imageId });
});
router.get('/images/:id', async (req, res) => {
  const img = found(await one('SELECT mime, data FROM images WHERE id=$1', [intParam(req.params.id)]), 'Image');
  res.set('Cache-Control', 'public, max-age=31536000, immutable').type(img.mime).send(img.data);
});
export default router;
