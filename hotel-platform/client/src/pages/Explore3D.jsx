import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useData from '../useData.js';
import { LANDMARKS, DELHI, mount } from '../three/landmarks.js';

const PHOTOS = { Mumbai: 'slide-mumbai', Agra: 'slide-taj', Manali: 'slide-manali', Alleppey: 'slide-kerala', 'India Gate': 'slide-indiagate', 'Lotus Temple': 'lotus' };

export default function Explore3D() {
  const { data, error } = useData('/hotels');
  const [pick, setPick] = useState('Agra');
  const box = useRef(null);
  const [failed, setFailed] = useState(false);
  const extra = DELHI.includes(pick);
  const hotel = data?.find((h) => h.city === pick);
  useEffect(() => {
    try { return mount(box.current, pick, !extra); } catch { setFailed(true); return undefined; }
  }, [pick, extra]);
  const chip = (city) => <button key={city} className={city === pick ? 'on' : ''} onClick={() => setPick(city)}>{city}</button>;
  return (
    <main className="three">
      <h1>See it in <em>3D</em></h1>
      <p>Pick a stay, then drag to spin and scroll or pinch to zoom. Models are simple artistic versions, not to scale.</p>
      {error && <p className="error">{error}</p>}
      <div className="chips">{data?.map((h) => chip(h.city))}</div>
      <div className="chips"><small>Delhi (no hotel there yet):</small>{DELHI.map(chip)}</div>
      <div className="stage" ref={box}>{failed && <p>3D needs WebGL, which this browser has turned off.</p>}</div>
      <div className="caption"><h2>{LANDMARKS[pick][0]}</h2>
        {PHOTOS[pick] && <img className="sight" src={`/${PHOTOS[pick]}.jpg`} alt={LANDMARKS[pick][0]} loading="lazy" />}
        {hotel ? <><p>Next to {hotel.name}</p><Link className="btn rose" to={`/hotels/${hotel.id}`}>View rooms →</Link></> : <p>A sight worth the trip to Delhi.</p>}</div>
    </main>
  );
}
