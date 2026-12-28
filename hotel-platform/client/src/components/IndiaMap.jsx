import { useState } from 'react';
import { Link } from 'react-router-dom';

// Stylised 3D board: pins sit at real latitude/longitude. No political borders are drawn.
const ICON = { sea: '🏖️', hills: '⛰️', desert: '🏜️', backwater: '🛶', snow: '🏔️', city: '🏙️', river: '🌊', heritage: '🕌' };

// Small label offsets so neighbouring pins stay readable.
const NUDGE = { Mumbai: [-4, -3], Lonavala: [5, 0], Ooty: [4, 0], Munnar: [-4, 0], Kodaikanal: [7, -1], Alleppey: [-6, 4] };

export default function IndiaMap({ hotels }) {
  const [active, setActive] = useState(null);
  const lons = hotels.map((h) => h.longitude), lats = hotels.map((h) => h.latitude);
  const pos = (v, list) => 7 + ((v - Math.min(...list)) / (Math.max(...list) - Math.min(...list) || 1)) * 86;
  const hotel = hotels.find((h) => h.id === active);
  return (
    <div className="map-wrap">
      <div className="map-stage">
        <div className="map-board">
          <span className="map-title">INDIA</span>
          {hotels.map((h) => (
            <button key={h.id} className={`pin ${active === h.id ? 'on' : ''}`} style={{ left: `${pos(h.longitude, lons) + (NUDGE[h.city]?.[0] ?? 0)}%`, top: `${100 - pos(h.latitude, lats) + (NUDGE[h.city]?.[1] ?? 0)}%` }}
              onClick={() => setActive(h.id)} aria-label={`${h.city}, ${h.state}`}>
              <span className="pin-land"><b>{ICON[h.terrain]}</b><small>{h.city}</small></span>
            </button>
          ))}
        </div>
      </div>
      <div className="map-info glass">
        {hotel ? (<><h3>{hotel.name}</h3><p>{hotel.city}, {hotel.state}</p><p>{hotel.description}</p><Link className="btn" to={`/hotels/${hotel.id}`}>View rooms →</Link></>)
          : <p>Tap a pin to explore one of our {hotels.length} stays.</p>}
      </div>
    </div>
  );
}
