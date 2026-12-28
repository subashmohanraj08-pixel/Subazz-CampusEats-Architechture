// SYNTHETIC data for 14 fictional properties, deliberately containing messy records.
import { cleanBooking } from '../services/clean.js';

export const HOTELS = [
  ['Marine Drive', 'Mumbai', 'Maharashtra', 'city', 18.94, 72.82, 'Art-deco rooms facing the curve of the Arabian Sea.'],
  ['Misty Ghats', 'Lonavala', 'Maharashtra', 'hills', 18.75, 73.41, 'Monsoon waterfalls and green valleys, a short drive from Mumbai.'],
  ['Palm Shore', 'Goa', 'Goa', 'sea', 15.55, 73.75, 'Beach mornings, slow lunches and sunset decks.'],
  ['Backwater House', 'Alleppey', 'Kerala', 'backwater', 9.49, 76.34, 'Wake up beside coconut-lined canals and houseboats.'],
  ['Tea Trail', 'Munnar', 'Kerala', 'hills', 10.09, 77.06, 'Cool air and tea gardens in every direction.'],
  ['Blue Mountain', 'Ooty', 'Tamil Nadu', 'hills', 11.41, 76.70, 'A quiet Nilgiri retreat with fireplaces.'],
  ['Lake Pine', 'Kodaikanal', 'Tamil Nadu', 'hills', 10.24, 77.49, 'Pine walks and misty views over the lake.'],
  ['Coffee Grove', 'Coorg', 'Karnataka', 'hills', 12.42, 75.74, 'Cottages inside a working-style coffee landscape.'],
  ['Pink Courtyard', 'Jaipur', 'Rajasthan', 'desert', 26.92, 75.79, 'Courtyards, arches and warm Rajasthani hosting.'],
  ['Lake Palace View', 'Udaipur', 'Rajasthan', 'heritage', 24.58, 73.68, 'Rooftop dinners above the city of lakes.'],
  ['Taj Gardens', 'Agra', 'Uttar Pradesh', 'heritage', 27.18, 78.04, 'A garden stay close to the Taj Mahal.'],
  ['Snow Peak', 'Manali', 'Himachal Pradesh', 'snow', 32.24, 77.19, 'Timber rooms under the Himalayan snow line.'],
  ['Ganga Bend', 'Rishikesh', 'Uttarakhand', 'river', 30.09, 78.27, 'Yoga decks and the sound of the river.'],
  ['Toy Train Lodge', 'Darjeeling', 'West Bengal', 'snow', 27.04, 88.26, 'Sunrise over high peaks and fresh tea.']
];

// The same room type is named differently from one property to another.
const NAMES = [['Deluxe Room', 'DLX Room', 'Deluxe', 'Superior Deluxe'],
  ['Premium View Room', 'Premium', 'View Room', 'Prem. View'], ['Family Suite', 'Fam Suite', 'Suite', 'Family Ste']];
const GUESTS = ['Aarav Sharma', 'Diya Nair', 'Kabir Mehta', 'Ananya Iyer', 'Rohan Das', 'Meera Pillai', 'Imran Khan', 'Sara Thomas'];
const COMMENTS = [[5, 'Lovely stay, the staff were very kind.'], [4, 'Great location and clean rooms.'],
  [3, 'Good stay, breakfast could be better.'], [5, 'Would happily come back with family.']];

export async function seed(db, today = new Date()) {
  let s = 42;
  const rand = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n); };
  const day = (offset) => new Date(today.getTime() + offset * 864e5).toISOString().slice(0, 10);

  for (const [h, [name, city, state, terrain, lat, lon, description]] of HOTELS.entries()) {
    const hotel = (await db.query(
      `INSERT INTO hotels(name,city,state,terrain,description,latitude,longitude) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [`The Great Indian Hotel ${name}`, city, state, terrain, description, lat, lon])).rows[0];
    const rooms = {};
    for (const [i, canonical] of ['Deluxe Room', 'Premium View Room', 'Family Suite'].entries()) {
      const price = [3500, 5500, 8500][i] + rand(10) * 150;
      const r = (await db.query(
        `INSERT INTO room_types(hotel_id,name,price_inr,capacity,total_rooms) VALUES($1,$2,$3,$4,$5) RETURNING id`,
        [hotel.id, canonical, price, [2, 3, 5][i], [10, 6, 3][i]])).rows[0];
      rooms[canonical] = { id: r.id, price };
    }
    const used = new Map(); // never seed more stays than a hotel has rooms
    for (let n = 0; n < 160; n++) {
      const type = rand(3);
      const start = rand(100) - 70;
      const nights = 1 + rand(4);
      const usd = rand(6) === 0;
      const canonical = ['Deluxe Room', 'Premium View Room', 'Family Suite'][type];
      const amount = rooms[canonical].price * nights;
      const raw = {
        roomType: NAMES[type][(h + n) % 4], amount: usd ? Math.round(amount / 88) : amount, currency: usd ? 'USD' : 'INR',
        checkIn: day(start), checkOut: n === 17 && h % 3 === 0 ? day(start - 2) : day(start + nights),
        guest: GUESTS[rand(GUESTS.length)], hotel: city
      };
      const result = cleanBooking(raw);
      if (!result.ok) {
        await db.query('INSERT INTO import_issues(reason, raw) VALUES($1,$2)', [result.reason, raw]);
        continue;
      }
      const c = result.value;
      const nightKeys = Array.from({ length: nights }, (_, k) => `${type}:${start + k}`);
      if (nightKeys.some((k) => (used.get(k) ?? 0) >= [10, 6, 3][type])) continue;
      nightKeys.forEach((k) => used.set(k, (used.get(k) ?? 0) + 1));
      const status = c.checkOut <= day(0) ? 'checked_out' : c.checkIn <= day(0) ? 'checked_in' : 'confirmed';
      await db.query(
        `INSERT INTO bookings(room_type_id,guest_name,check_in,check_out,guests,amount_inr,status) VALUES($1,$2,$3,$4,$5,$6,$7)`,
        [rooms[c.roomType].id, c.guest, c.checkIn, c.checkOut, 1 + rand(2), c.amountInr, status]);
    }
    for (let n = 0; n < 3; n++) {
      const [rating, comment] = COMMENTS[rand(COMMENTS.length)];
      await db.query('INSERT INTO reviews(hotel_id,guest_name,rating,comment) VALUES($1,$2,$3,$4)',
        [hotel.id, GUESTS[rand(GUESTS.length)], rating, comment]);
    }
  }
}
