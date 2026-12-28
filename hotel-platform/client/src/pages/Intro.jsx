import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const SLIDES = [
  ['slide-mumbai', 'Mumbai', 'Gateway of India, where history meets the sea'],
  ['slide-indiagate', 'India Gate', 'Walk the grand heart of Delhi'],
  ['slide-taj', 'Taj Mahal', 'Wake up close to the wonder of Agra'],
  ['slide-manali', 'Manali', 'Temples, prayer flags and Himalayan peaks'],
  ['slide-kerala', 'Kerala', 'Slow evenings under the coconut palms']
];
const BOXES = [['Tours', 'Spin the famous sights near our stays in 3D.', '/explore-3d'], ['Hotels', '14 boutique stays where travellers love to go.', '/destinations'], ['Dining', 'Waterfront tables and local flavours.', '/destinations?terrain=sea']];

export default function Intro() {
  const [i, setI] = useState(0);
  const go = (n) => setI((n + SLIDES.length) % SLIDES.length);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => go(i + 1), 5000);
    return () => clearTimeout(t);
  }, [i]);
  const [, title, line] = SLIDES[i];
  return (
    <main className="intro">
      {SLIDES.map(([img], n) => <div key={img} className={`slide ${n === i ? 'on' : ''}`} style={Math.abs(n - i) < 2 || n === 0 ? { backgroundImage: `url(/${img}.jpg)` } : undefined} />)}
      <Link to="/home" className="slide-link" aria-label="Enter The Great Indian Hotel" />
      <Link to="/home" className="intro-brand">The Great <em>Indian</em> Hotel</Link>
      <div className="intro-title" key={title}><span>Explore</span><h1>{title}</h1><p>{line}</p><b>Click to enter →</b></div>
      <button className="arrow left" onClick={() => go(i - 1)} aria-label="Previous slide">‹</button>
      <button className="arrow right" onClick={() => go(i + 1)} aria-label="Next slide">›</button>
      <div className="dots">{SLIDES.map((s, n) => <button key={s[0]} className={n === i ? 'on' : ''} onClick={() => go(n)} aria-label={s[1]} />)}</div>
      <div className="intro-boxes">{BOXES.map(([h, p, to]) => <Link key={h} to={to}><h3>{h}</h3><p>{p}</p></Link>)}</div>
    </main>
  );
}
