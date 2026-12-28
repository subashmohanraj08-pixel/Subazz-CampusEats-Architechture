import { describe, it, expect } from 'vitest';
import { canonicalRoomType, toInr, cleanBooking } from '../../server/services/clean.js';
import { computeMetrics } from '../../server/services/metrics.js';
import { bookingSchema, signupSchema } from '../../shared/schemas.js';

describe('cleaning messy data', () => {
  it('maps renamed room types', () => {
    expect(canonicalRoomType('  DLX   Room ')).toBe('Deluxe Room');
    expect(canonicalRoomType('Fam Suite')).toBe('Family Suite');
    expect(canonicalRoomType('Penthouse')).toBeNull();
  });
  it('converts USD to INR and rejects unknown currency', () => {
    expect(toInr(10, 'usd')).toBe(880);
    expect(toInr(1000, 'INR')).toBe(1000);
    expect(toInr(10, 'EUR')).toBeNull();
  });
  it('rejects check-out before check-in', () => {
    const r = cleanBooking({ roomType: 'Deluxe', amount: 100, currency: 'INR', checkIn: '2026-01-05', checkOut: '2026-01-03' });
    expect(r).toEqual({ ok: false, reason: 'Check-out is not after check-in' });
  });
});

describe('occupancy, ADR, RevPAR', () => {
  const booking = { check_in: '2026-01-01', check_out: '2026-01-05', rooms: 1, amount_inr: 8000, status: 'confirmed' };
  it('prorates stays that cross the range edge', () => {
    const m = computeMetrics({ bookings: [booking], totalRooms: 2, from: '2026-01-03', to: '2026-01-08' });
    expect(m).toMatchObject({ soldRoomNights: 2, availableRoomNights: 10, revenueInr: 4000, occupancyRate: 20, adr: 2000, revpar: 400 });
  });
  it('ignores cancelled bookings and survives zero rooms', () => {
    const m = computeMetrics({ bookings: [{ ...booking, status: 'cancelled' }], totalRooms: 0, from: '2026-01-01', to: '2026-01-02' });
    expect(m).toMatchObject({ occupancyRate: 0, adr: 0, revpar: 0 });
  });
});

describe('shared validation', () => {
  it('blocks reversed and impossible dates', () => {
    expect(bookingSchema.safeParse({ roomTypeId: 1, checkIn: '2030-02-10', checkOut: '2030-02-09', guests: 1 }).success).toBe(false);
    expect(bookingSchema.safeParse({ roomTypeId: 1, checkIn: '2030-02-30', checkOut: '2030-03-05', guests: 1 }).success).toBe(false);
  });
  it('requires a strong enough password', () => {
    expect(signupSchema.safeParse({ name: 'Asha', email: 'a@b.com', password: 'password' }).success).toBe(false);
  });
});
