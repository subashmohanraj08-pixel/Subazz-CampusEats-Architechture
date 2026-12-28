import { Link, useLocation } from 'react-router-dom';

const ICONS = [
  ['Home', '/home', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
  ['Stays', '/destinations', 'M3 18V7m0 7h18v4m0-4v-2a3 3 0 0 0-3-3h-7v5M7 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3'],
  ['Dining', '/destinations?terrain=sea', 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 3c-2 2-3 5-3 9h3v9z'],
  ['3D view', '/explore-3d', 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9'],
  ['Hills', '/destinations?terrain=hills', 'M3 19l6-11 4 7 3-4 5 8z'],
  ['Map', '/home#map', 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zm0-9a2 2 0 1 0 0-4 2 2 0 0 0 0 4'],
  ['Contact', '/home#contact', 'M4 6h16v12H4zm0 0l8 7 8-7']
];

export default function SideNav() {
  const { pathname, search, hash } = useLocation();
  const here = pathname + search + hash;
  return (
    <nav className="side" aria-label="Quick links">
      {ICONS.map(([label, to, d]) => <Link key={label} to={to} aria-label={label} title={label} className={here === to ? 'on' : ''}><svg viewBox="0 0 24 24"><path d={d} /></svg></Link>)}
    </nav>
  );
}
