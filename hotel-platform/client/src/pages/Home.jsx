import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Scene from '../components/Scene.jsx';
import IndiaMap from '../components/IndiaMap.jsx';
import HotelCard from '../components/HotelCard.jsx';
import useData from '../useData.js';
import { api, check } from '../api.js';
import { enquirySchema } from '../../../shared/schemas.js';

const ICONS = [
  ['Home', '/', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
  ['Stays', '/destinations', 'M3 18V7m0 7h18v4m0-4v-2a3 3 0 0 0-3-3h-7v5M7 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3'],
  ['Dining', '/destinations?terrain=sea', 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 3c-2 2-3 5-3 9h3v9z'],
  ['Hills', '/destinations?terrain=hills', 'M3 19l6-11 4 7 3-4 5 8z'],
  ['Map', '/#map', 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zm0-9a2 2 0 1 0 0-4 2 2 0 0 0 0 4'],
  ['Contact', '/#contact', 'M4 6h16v12H4zm0 0l8 7 8-7']
];

function Contact({ hotels }) {
  const [msg, setMsg] = useState('');
  const send = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (!values.hotelId) delete values.hotelId;
    try {
      await api('/enquiries', { method: 'POST', body: check(enquirySchema, values) });
      form.reset(); setMsg('Thank you! Our front desk will write back.');
    } catch (err) { setMsg(err.message); }
  };
  return (
    <section id="contact" className="forest">
      <Scene terrain="hills" />
      <div className="forest-body">
        <div>
          <h2>Stay a little <em>longer</em></h2>
          <p>Fourteen boutique stays, one warm Indian welcome.</p>
          <p>📍 Head office: Fort, Mumbai 400001<br />✉️ hello@greatindianhotel.example<br />📞 +91 22 0000 0000</p>
          <p className="fine">A fictional hotel group built as a student project. Booking data is synthetic.</p>
        </div>
        <form className="glass" onSubmit={send}>
          <h3>Send an enquiry</h3>
          <input name="name" placeholder="Your name" aria-label="Your name" required />
          <input name="email" type="email" placeholder="Email" aria-label="Email" required />
          <input name="phone" placeholder="Phone (optional)" aria-label="Phone" />
          <select name="hotelId" aria-label="Hotel"><option value="">Any hotel</option>{hotels.map((h) => <option key={h.id} value={h.id}>{h.city}</option>)}</select>
          <textarea name="message" rows="3" placeholder="How can we help?" aria-label="Message" required />
          <button className="btn rose">Send →</button>
          <p role="status">{msg}</p>
        </form>
      </div>
    </section>
  );
}

export default function Home() {
  const { data, error } = useData('/hotels');
  const go = useNavigate();
  const hotels = data ?? [];
  const search = (e) => {
    e.preventDefault();
    const q = new URLSearchParams([...new FormData(e.currentTarget)].filter(([, v]) => v));
    go(`/destinations?${q}`);
  };
  return (
    <main>
      <section className="hero">
        <div className="hero-panel">
          <img className="hero-photo" src="/hero.jpg" alt="Cliffside hotel with a pool above the sea" fetchPriority="high" />
          <nav className="side" aria-label="Quick links">
            {ICONS.map(([label, to, d]) => <Link key={label} to={to} aria-label={label} title={label}><svg viewBox="0 0 24 24"><path d={d} /></svg></Link>)}
          </nav>
          <div className="hero-text">
            <h1>A warmer <br />side <em>of India</em></h1>
            <p>Boutique stays where travellers love to explore.</p>
            <Link className="btn" to="/destinations">View stays →</Link>
          </div>
          <div className="hero-bar">
            <Link to="/destinations?terrain=sea" className="feature"><img src="/room.jpg" alt="" /><span><b>Tide Rooms</b>Goa and Mumbai →</span></Link>
            <form className="search" onSubmit={search}>
              <label>Check in<input type="date" name="checkIn" /></label>
              <label>Check out<input type="date" name="checkOut" /></label>
              <label>Guests<select name="guests">{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
              <button className="btn rose">Search →</button>
            </form>
            <Link to="/destinations?terrain=backwater" className="feature"><img src="/dining.jpg" alt="" /><span><b>Sunset Dining</b>Waterfront stays →</span></Link>
          </div>
        </div>
      </section>
      <section className="page">
        <h2>Loved by <em>explorers</em></h2>
        {error && <p className="error">{error}</p>}
        <div className="grid">{hotels.filter((h) => ['Goa', 'Alleppey', 'Jaipur', 'Manali'].includes(h.city)).map((h) => <HotelCard key={h.id} hotel={h} />)}</div>
      </section>
      <Contact hotels={hotels} />
      {hotels.length > 0 && <section id="map" className="map-section"><h2>Find us on the <em>map</em></h2><IndiaMap hotels={hotels} /></section>}
    </main>
  );
}
