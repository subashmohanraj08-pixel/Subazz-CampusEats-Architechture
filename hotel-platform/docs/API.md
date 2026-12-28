# API documentation

Base path `/api`. JSON in and out. Protected routes need `Authorization: Bearer <accessToken>`.
Errors always look like `{ "error": "message", "details": [{ "field": "...", "message": "..." }] }`.

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | /health | public | database check |
| POST | /auth/signup | public | `name, email, password` (8+ chars, letter and number) |
| POST | /auth/login | public | returns `accessToken` (15 min), sets refresh cookie (7 days) |
| POST | /auth/refresh | cookie | rotates the refresh token |
| POST | /auth/logout | cookie | |
| GET | /hotels | public | `q, state, terrain, maxPrice, guests, checkIn, checkOut, sort=price\|rating` |
| GET | /hotels/:id | public | rooms and reviews included |
| POST, PUT, DELETE | /hotels, /hotels/:id | admin | `name, city, state, terrain, description, latitude, longitude` |
| POST, PUT, DELETE | /rooms, /rooms/:id | admin | `hotelId, name, priceInr, capacity, totalRooms` |
| POST | /hotels/:id/image | admin | multipart field `image`; JPG, PNG, WebP up to 2 MB |
| GET | /images/:id | public | |
| POST | /hotels/:id/reviews | user, after a stay | `rating, comment` |
| POST | /bookings | user | `roomTypeId, checkIn, checkOut, guests, rooms` |
| GET | /bookings | user | own bookings |
| PATCH | /bookings/:id | owner (cancel) or admin | `status` |
| DELETE | /bookings/:id | admin | |
| POST | /enquiries | public | `name, email, phone?, hotelId?, message` |
| GET | /admin/dashboard | admin | `from, to` (to is exclusive) |
| GET | /admin/bookings, /admin/enquiries, /admin/import-issues | admin | |
| PATCH | /admin/enquiries/:id | admin | mark handled |
| POST | /admin/jobs/run | admin | process queued email jobs |
