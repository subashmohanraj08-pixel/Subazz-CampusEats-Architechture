// Turns messy raw records into clean rows. Bad rows are reported, never silently fixed.
export const USD_TO_INR = 88; // fixed demo rate, see README

const ROOM_ALIASES = {
  'Deluxe Room': ['deluxe', 'deluxe room', 'dlx', 'dlx room', 'superior deluxe'],
  'Premium View Room': ['premium', 'premium view', 'premium view room', 'view room', 'prem. view'],
  'Family Suite': ['suite', 'family suite', 'fam suite', 'family ste']
};
const lookup = new Map(Object.entries(ROOM_ALIASES).flatMap(([k, v]) => v.map((a) => [a, k])));

export const canonicalRoomType = (raw) => lookup.get(String(raw).trim().toLowerCase().replace(/\s+/g, ' ')) ?? null;

export function toInr(amount, currency) {
  const n = Number(amount);
  const c = String(currency).trim().toUpperCase();
  if (!Number.isFinite(n) || n <= 0) return null;
  if (c === 'INR') return Math.round(n);
  if (c === 'USD') return Math.round(n * USD_TO_INR);
  return null;
}

export function cleanBooking(raw) {
  const roomType = canonicalRoomType(raw.roomType);
  if (!roomType) return { ok: false, reason: 'Unknown room type' };
  const amountInr = toInr(raw.amount, raw.currency);
  if (amountInr === null) return { ok: false, reason: 'Bad amount or currency' };
  if (!(raw.checkOut > raw.checkIn)) return { ok: false, reason: 'Check-out is not after check-in' };
  return { ok: true, value: { ...raw, roomType, amountInr } };
}
