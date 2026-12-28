import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useData from '../useData.js';
import { useAuth } from '../auth.jsx';
import { api, check, inr } from '../api.js';
import { Cover } from '../components/HotelCard.jsx';
import { bookingSchema, reviewSchema } from '../../../shared/schemas.js';

export default function Hotel() {
  const { id } = useParams();
  const { data: hotel, error, reload } = useData(`/hotels/${id}`);
  const { user } = useAuth();
  const go = useNavigate();
  const [msg, setMsg] = useState('');

  const submit = (schema, path, after) => async (e) => {
    e.preventDefault();
    if (!user) return go('/login');
    const values = Object.fromEntries(new FormData(e.currentTarget));
    try { await api(path, { method: 'POST', body: check(schema, values) }); setMsg(''); after(); }
    catch (err) { setMsg(err.message); }
  };
  if (error) return <p className="page error">{error}</p>;
  if (!hotel) return <p className="page">Loading…</p>;
  return (
    <main>
      <section className="banner"><Cover hotel={hotel} /><div><h1>{hotel.city}</h1><p>{hotel.name}</p></div></section>
      <section className="page split">
        <div>
          <p>{hotel.description}</p>
          <h2>Rooms</h2>
          {hotel.rooms.map((r) => <div className="row" key={r.id}><img className="thumb" src={r.name.includes('Premium') ? '/room-gold.jpg' : '/room-wood.jpg'} alt={`${r.name} (sample photo)`} loading="lazy" /><b>{r.name}</b><span>Up to {r.capacity} guests</span><span>{inr(r.price_inr)} / night</span></div>)}
          <h2>Guest reviews</h2>
          {hotel.reviews.map((r) => <div className="row" key={r.id}><span>{'★'.repeat(r.rating)}</span><span>{r.comment}</span><small>{r.guest_name}</small></div>)}
          {user && <form className="inline" onSubmit={submit(reviewSchema, `/hotels/${id}/reviews`, reload)}>
            <select name="rating" aria-label="Rating">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
            <input name="comment" placeholder="Review after your stay" aria-label="Comment" /><button className="btn">Post</button></form>}
        </div>
        <form className="glass book" onSubmit={submit(bookingSchema, '/bookings', () => go('/bookings'))}>
          <h3>Book your stay</h3>
          <label>Room<select name="roomTypeId">{hotel.rooms.map((r) => <option key={r.id} value={r.id}>{r.name} · {inr(r.price_inr)}</option>)}</select></label>
          <label>Check in<input type="date" name="checkIn" required /></label>
          <label>Check out<input type="date" name="checkOut" required /></label>
          <label>Guests<input type="number" name="guests" min="1" max="8" defaultValue="2" /></label>
          <label>Rooms<input type="number" name="rooms" min="1" max="5" defaultValue="1" /></label>
          <button className="btn rose">{user ? 'Confirm booking' : 'Log in to book'}</button>
          <p className="error" role="alert">{msg}</p>
          <small>Demo only: no payment is taken.</small>
        </form>
      </section>
    </main>
  );
}
