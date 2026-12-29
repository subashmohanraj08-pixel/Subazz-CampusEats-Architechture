# The Great Indian Hotel

**Live:** https://the-great-indian-hotel.vercel.app (API: `/api/hotels`, docs: [docs/API.md](docs/API.md))

Full-stack hotel booking and enquiry website for a **fictional** Mumbai boutique hotel group with 14 properties. Student internship project.

## Features
- Sign-up and login with JWT access tokens and rotating refresh tokens; user and admin roles
- Intro slideshow, stylised India map
- Search with filters, booking with overbooking protection, enquiries, reviews
- Admin: CRUD for hotels, rooms and bookings, photo upload, occupancy, ADR and RevPAR
- Validation shared by client and server, consistent error shape, JSON logs
- Email notifications through a database job queue (needs `RESEND_API_KEY`)

## Run locally
Needs Node 22 and PostgreSQL 16.
```bash
cd hotel-platform
npm install
cp .env.example .env      # fill in the values
npm run db:setup          # creates tables, seeds data, creates the admin
npm run dev:api           # terminal 1
npm run dev               # terminal 2, open http://localhost:5173
```

## Tests
```bash
createdb hotel_test
NODE_ENV=test DATABASE_URL=postgres://USER:PASSWORD@localhost:5432/hotel_test npm test
```
API tests **wipe** the database, so they run only when its name ends in `_test`. Without it they are skipped.

## Deploy on Vercel
1. Import the repository and set **Root Directory** to `hotel-platform`.
2. Add a Postgres database (Neon) from the Storage tab; it sets `DATABASE_URL`.
3. Add `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
4. Deploy. The build creates tables and seeds an empty database.

## Data
All data is **synthetic** (`server/db/seed.js`). It includes room types renamed across properties, INR and USD rates and check-out dates before check-in dates.
- Room names are mapped to three standard types.
- USD is converted at a fixed rate of 88 INR (demo value).
- Invalid records are not imported; admins see them under Front desk.

Metrics: occupancy = sold room nights ÷ available room nights; ADR = room revenue ÷ sold nights; RevPAR = revenue ÷ available nights.

## Docs
[API](docs/API.md) · [Architecture and scaling](docs/ARCHITECTURE.md) · [Presentation](docs/The-Great-Indian-Hotel.pptx)

## Limits
No online payment. The intro, home, login, hotel and room photos are sample images adapted from references supplied by the author (mostly from Pinterest); usage rights are not confirmed, so replace them with licensed photos before real use. The 3D models are simple hand-built shapes. The map is a stylised view, not a political map.
