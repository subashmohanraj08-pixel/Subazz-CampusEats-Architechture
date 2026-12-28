import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../server/app.js';
import { setup } from '../../server/db/setup.js';
import { closePool } from '../../server/db.js';

const url = process.env.DATABASE_URL;
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0, 0]);

// This suite WIPES the database, so it only runs against a database whose name ends in _test.
describe.skipIf(!url?.endsWith('_test'))('API', () => {
  let admin, user, roomId;
  const bearer = (t) => ({ Authorization: `Bearer ${t}` });

  beforeAll(async () => {
    process.env.ADMIN_EMAIL = 'admin@test.local';
    process.env.ADMIN_PASSWORD = 'Test-only-pass1';
    await setup({ reset: true });
    admin = (await request(app).post('/api/auth/login').send({ email: 'admin@test.local', password: 'Test-only-pass1' })).body.accessToken;
    user = (await request(app).post('/api/auth/signup').send({ name: 'Guest One', email: 'g@test.local', password: 'guestpass1' })).body.accessToken;
  });
  afterAll(closePool);

  it('seeds 14 hotels and quarantines bad dates', async () => {
    expect((await request(app).get('/api/hotels')).body).toHaveLength(14);
    const issues = await request(app).get('/api/admin/import-issues').set(bearer(admin));
    expect(issues.body.length).toBeGreaterThan(0);
  });
  it('searches with filters', async () => {
    const res = await request(app).get('/api/hotels?q=goa');
    expect(res.body.map((h) => h.city)).toEqual(['Goa']);
    expect((await request(app).get('/api/hotels?maxPrice=1')).body).toHaveLength(0);
    expect((await request(app).get(`/api/hotels?checkIn=${day(5)}&checkOut=${day(3)}`)).status).toBe(400);
  });
  it('rotates refresh tokens', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'g@test.local', password: 'guestpass1' });
    const cookie = login.headers['set-cookie'];
    expect((await request(app).post('/api/auth/refresh').set('Cookie', cookie)).status).toBe(200);
    expect((await request(app).post('/api/auth/refresh').set('Cookie', cookie)).status).toBe(401);
  });
  it('enforces roles', async () => {
    expect((await request(app).get('/api/admin/dashboard')).status).toBe(401);
    expect((await request(app).get('/api/admin/dashboard').set(bearer(user))).status).toBe(403);
    const dash = await request(app).get('/api/admin/dashboard').set(bearer(admin));
    expect(dash.body.hotels).toHaveLength(14);
  });
  it('lets admin do hotel and room CRUD', async () => {
    const body = { name: 'Test Stay', city: 'Pune', state: 'Maharashtra', terrain: 'city', description: 'A temporary test hotel.', latitude: 18.5, longitude: 73.8 };
    const hotel = await request(app).post('/api/hotels').set(bearer(admin)).send(body);
    expect(hotel.status).toBe(201);
    const room = { hotelId: hotel.body.id, name: 'Only Room', priceInr: 2000, capacity: 2, totalRooms: 1 };
    const made = await request(app).post('/api/rooms').set(bearer(admin)).send(room);
    roomId = made.body.id;
    expect((await request(app).put(`/api/rooms/${roomId}`).set(bearer(admin)).send({ ...room, priceInr: 2500 })).body.price_inr).toBe(2500);
    expect((await request(app).put(`/api/hotels/${hotel.body.id}`).set(bearer(admin)).send({ ...body, city: 'Nashik' })).body.city).toBe('Nashik');
    const upload = await request(app).post(`/api/hotels/${hotel.body.id}/image`).set(bearer(admin)).attach('image', PNG, 'a.png');
    expect(upload.status).toBe(201);
    expect((await request(app).get(`/api/images/${upload.body.imageId}`)).headers['content-type']).toBe('image/png');
    const bad = await request(app).post(`/api/hotels/${hotel.body.id}/image`).set(bearer(admin)).attach('image', Buffer.from('<svg/>'), 'a.png');
    expect(bad.status).toBe(400);
  });
  it('books, prevents overbooking and allows cancelling', async () => {
    const body = { roomTypeId: roomId, checkIn: day(10), checkOut: day(12), guests: 2 };
    const results = await Promise.all([1, 2].map(() => request(app).post('/api/bookings').set(bearer(user)).send(body)));
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    const booking = results.find((r) => r.status === 201).body;
    expect(booking.amount_inr).toBe(5000);
    expect((await request(app).get('/api/bookings').set(bearer(user))).body).toHaveLength(1);
    expect((await request(app).patch(`/api/bookings/${booking.id}`).set(bearer(user)).send({ status: 'cancelled' })).status).toBe(200);
    expect((await request(app).delete(`/api/bookings/${booking.id}`).set(bearer(admin))).status).toBe(204);
  });
  it('returns consistent validation errors', async () => {
    const res = await request(app).post('/api/enquiries').send({ name: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details.length).toBeGreaterThan(0);
  });
});
