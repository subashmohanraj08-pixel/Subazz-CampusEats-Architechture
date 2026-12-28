import { StrictMode, Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth.jsx';
import Home from './pages/Home.jsx';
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
        <Link to="/" className="brand">The Great <em>Indian</em> Hotel</Link>
        <nav className="pill">
          <NavLink to="/" end>Stay</NavLink><NavLink to="/destinations">Destinations</NavLink>
          <Link to="/#contact">Contact</Link>
          {user && <NavLink to="/bookings">My trips</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Front desk</NavLink>}
        </nav>
        {user ? <button className="btn" onClick={logout}>Log out</button> : <Link className="btn" to="/login">Log in →</Link>}
      </header>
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
