// Validation rules used by BOTH the React client and the Express server.
import { z } from 'zod';

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
  .refine((s) => !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s), 'Invalid date');
const email = z.string().trim().toLowerCase().email('Enter a valid email').max(120);
const name = z.string().trim().min(2, 'Name is too short').max(80);
const id = z.coerce.number().int().positive();

export const signupSchema = z.object({
  name, email,
  password: z.string().min(8, 'At least 8 characters').max(72)
    .regex(/[A-Za-z]/, 'Add a letter').regex(/\d/, 'Add a number')
});
export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required').max(72) });

export const bookingSchema = z.object({
  roomTypeId: id, checkIn: date, checkOut: date,
  guests: z.coerce.number().int().min(1).max(8),
  rooms: z.coerce.number().int().min(1).max(5).default(1)
}).refine((b) => b.checkOut > b.checkIn, { message: 'Check-out must be after check-in', path: ['checkOut'] })
  .refine((b) => (Date.parse(b.checkOut) - Date.parse(b.checkIn)) / 864e5 <= 30, { message: 'Maximum stay is 30 nights', path: ['checkOut'] });

export const enquirySchema = z.object({
  name, email,
  phone: z.string().trim().regex(/^[0-9+ -]{8,15}$/, 'Enter a valid phone number').or(z.literal('')).default(''),
  hotelId: id.optional(),
  message: z.string().trim().min(10, 'Tell us a bit more (10+ characters)').max(1000)
});
export const reviewSchema = z.object({ rating: z.coerce.number().int().min(1).max(5), comment: z.string().trim().min(3).max(600) });

export const hotelSchema = z.object({
  name: z.string().trim().min(3).max(100), city: name, state: name,
  terrain: z.enum(['sea', 'hills', 'desert', 'backwater', 'snow', 'city', 'river', 'heritage']),
  description: z.string().trim().min(10).max(800),
  latitude: z.coerce.number().min(6).max(37), longitude: z.coerce.number().min(68).max(98)
});
export const roomSchema = z.object({
  hotelId: id, name: z.string().trim().min(3).max(80),
  priceInr: z.coerce.number().min(500).max(200000),
  capacity: z.coerce.number().int().min(1).max(8),
  totalRooms: z.coerce.number().int().min(1).max(200)
});
export const statusSchema = z.object({ status: z.enum(['confirmed', 'checked_in', 'checked_out', 'cancelled']) });
