import { StrictMode, Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth.jsx';
import Home from './pages/Home.jsx';
import SideNav from './components/SideNav.jsx';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/outfit/latin-400.css';
import '@fontsource/outfit/latin-500.css';
import './styles.css';

const Destinations = lazy(() => import('./pages/Destinations.jsx'));
const Hotel = lazy(() => import('./pages/Hotel.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Bookings = lazy(() => import('./pages/Bookings.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));

function Layout() {
  const { user, logout } = useAuth();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 100);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <header className="top">
        <Link to="/" className="brand">
          <svg viewBox="0 0 36 20" aria-hidden="true"><path d="M2 8c8-8 14 6 32-2M2 16c8-8 14 6 32-2" /></svg>
          <span>The Great <em>Indian</em> Hotel</span>
        </Link>
        <nav className="pill">
          <NavLink to="/" end>Stay</NavLink><NavLink to="/destinations">Destinations</NavLink>
          <Link to="/#contact">Contact</Link>
          {user && <NavLink to="/bookings">My trips</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Front desk</NavLink>}
        </nav>
        <div className="actions">
          <Link to="/destinations" className="round" aria-label="Search stays"><svg viewBox="0 0 24 24"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12l4 4" /></svg></Link>
          {user ? <button className="btn" onClick={logout}>Log out</button> : <Link className="btn go" to="/login">Book your stay <i>→</i></Link>}
        </div>
      </header>
      <SideNav />
      <Suspense fallback={<p className="page">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/hotels/:id" element={<Hotel />} />
          <Route path="/login" element={<Login />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<p className="page">Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
      </Suspense>
    </>
  );
}
createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><AuthProvider><Layout /></AuthProvider></BrowserRouter></StrictMode>
);
