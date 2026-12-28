CREATE TABLE IF NOT EXISTS users(
  id serial PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS refresh_tokens(
  token_hash text PRIMARY KEY, user_id int NOT NULL REFERENCES users ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS hotels(
  id serial PRIMARY KEY, name text NOT NULL UNIQUE, city text NOT NULL, state text NOT NULL, terrain text NOT NULL,
  description text NOT NULL, latitude real NOT NULL, longitude real NOT NULL, image_id int);
CREATE TABLE IF NOT EXISTS images(
  id serial PRIMARY KEY, hotel_id int NOT NULL REFERENCES hotels ON DELETE CASCADE, mime text NOT NULL,
  data bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS room_types(
  id serial PRIMARY KEY, hotel_id int NOT NULL REFERENCES hotels ON DELETE CASCADE, name text NOT NULL,
  price_inr numeric(10,2) NOT NULL CHECK (price_inr > 0), capacity int NOT NULL CHECK (capacity > 0),
  total_rooms int NOT NULL CHECK (total_rooms > 0), UNIQUE (hotel_id, name));
CREATE TABLE IF NOT EXISTS bookings(
  id serial PRIMARY KEY, user_id int REFERENCES users ON DELETE SET NULL,
  room_type_id int NOT NULL REFERENCES room_types ON DELETE RESTRICT, guest_name text NOT NULL,
  check_in date NOT NULL, check_out date NOT NULL, guests int NOT NULL, rooms int NOT NULL DEFAULT 1,
  amount_inr numeric(12,2) NOT NULL,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','checked_in','checked_out','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(), CHECK (check_out > check_in));
CREATE INDEX IF NOT EXISTS bookings_room_dates ON bookings(room_type_id, check_in, check_out);
CREATE TABLE IF NOT EXISTS reviews(
  id serial PRIMARY KEY, hotel_id int NOT NULL REFERENCES hotels ON DELETE CASCADE,
  user_id int REFERENCES users ON DELETE SET NULL, guest_name text NOT NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5), comment text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hotel_id, user_id));
CREATE TABLE IF NOT EXISTS enquiries(
  id serial PRIMARY KEY, hotel_id int REFERENCES hotels ON DELETE SET NULL, name text NOT NULL, email text NOT NULL,
  phone text NOT NULL DEFAULT '', message text NOT NULL, handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS import_issues(id serial PRIMARY KEY, reason text NOT NULL, raw jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS jobs(
  id serial PRIMARY KEY, type text NOT NULL, payload jsonb NOT NULL, status text NOT NULL DEFAULT 'queued',
  attempts int NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now());
