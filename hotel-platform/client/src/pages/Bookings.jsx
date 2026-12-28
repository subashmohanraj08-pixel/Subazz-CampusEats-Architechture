import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import useData from '../useData.js';
import { useAuth } from '../auth.jsx';
import { api, inr } from '../api.js';

export default function Bookings() {
  const { user, ready } = useAuth();
  const { data, error, reload } = useData(user ? '/bookings' : null);
  const [msg, setMsg] = useState('');
  if (ready && !user) return <Navigate to="/login" replace />;
  const cancel = async (id) => {
    try { await api(`/bookings/${id}`, { method: 'PATCH', body: { status: 'cancelled' } }); reload(); }
    catch (e) { setMsg(e.message); }
  };
  return (
    <main className="page"><h1>My trips</h1>
      <p className="error">{error || msg}</p>
      {data?.length === 0 && <p>No bookings yet.</p>}
      {data?.map((b) => (
        <div className="row" key={b.id}><b>{b.city}</b><span>{b.room_name}</span><span>{b.check_in} → {b.check_out}</span><span>{inr(b.amount_inr)}</span><span>{b.status}</span>
          {b.status === 'confirmed' && <button className="btn" onClick={() => cancel(b.id)}>Cancel</button>}</div>
      ))}
    </main>
  );
}
