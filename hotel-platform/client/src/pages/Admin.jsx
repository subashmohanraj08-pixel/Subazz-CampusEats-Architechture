import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import useData from '../useData.js';
import { useAuth } from '../auth.jsx';
import { api, check, inr } from '../api.js';
import { hotelSchema, roomSchema } from '../../../shared/schemas.js';

const TERRAINS = ['sea', 'hills', 'backwater', 'desert', 'heritage', 'snow', 'river', 'city'];
const iso = (d) => new Date(d).toISOString().slice(0, 10);

function useAction(reload) {
  const [msg, setMsg] = useState('');
  return [msg, async (fn) => { try { await fn(); setMsg('Saved'); reload(); } catch (e) { setMsg(e.message); } }];
}

function Dashboard() {
  const [range, setRange] = useState({ from: iso(Date.now() - 30 * 864e5), to: iso(Date.now()) });
  const { data, error } = useData(`/admin/dashboard?from=${range.from}&to=${range.to}`);
  const o = data?.overall;
  return (
    <>
      <div className="inline">{['from', 'to'].map((k) => <label key={k}>{k}<input type="date" value={range[k]} onChange={(e) => e.target.value && setRange({ ...range, [k]: e.target.value })} /></label>)}</div>
      <p className="error">{error}</p>
      {o && <>
        <div className="stats">{[['Occupancy', `${o.occupancyRate}%`], ['ADR', inr(o.adr)], ['RevPAR', inr(o.revpar)], ['Revenue', inr(o.revenueInr)]].map(([k, v]) => <div className="glass" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
        <div className="scroll"><table><thead><tr><th>Hotel</th><th>Occupancy</th><th /><th>ADR</th><th>RevPAR</th></tr></thead>
          <tbody>{data.hotels.map((h) => <tr key={h.id}><td>{h.city}</td><td>{h.occupancyRate}%</td><td><i className="bar" style={{ width: `${Math.min(h.occupancyRate, 100)}px` }} /></td><td>{inr(h.adr)}</td><td>{inr(h.revpar)}</td></tr>)}</tbody></table></div>
      </>}
    </>
  );
}

function Hotels() {
  const { data, reload } = useData('/hotels');
  const [edit, setEdit] = useState(null); // hotel object, or {} for a new one
  const [msg, run] = useAction(reload);
  const save = (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => { await api(edit.id ? `/hotels/${edit.id}` : '/hotels', { method: edit.id ? 'PUT' : 'POST', body: check(hotelSchema, v) }); setEdit(null); });
  };
  const upload = (id, file) => file && run(() => { const f = new FormData(); f.append('image', file); return api(`/hotels/${id}/image`, { method: 'POST', body: f }); });
  return (
    <>
      <p role="status">{msg}</p>
      <button className="btn rose" onClick={() => setEdit({})}>+ New hotel</button>
      {edit && <form className="glass stack" onSubmit={save} key={edit.id ?? 'new'}>
        {['name', 'city', 'state', 'latitude', 'longitude', 'description'].map((k) => <label key={k}>{k}<input name={k} defaultValue={edit[k] ?? ''} /></label>)}
        <label>terrain<select name="terrain" defaultValue={edit.terrain ?? 'city'}>{TERRAINS.map((t) => <option key={t}>{t}</option>)}</select></label>
        <button className="btn">Save</button><button type="button" className="btn" onClick={() => setEdit(null)}>Close</button>
      </form>}
      {edit?.id && <Rooms hotelId={edit.id} />}
      {data?.map((h) => <div className="row" key={h.id}><b>{h.city}</b><span>{h.name}</span>
        <button className="btn" onClick={() => setEdit(h)}>Edit / rooms</button>
        <label className="btn">Photo<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => upload(h.id, e.target.files[0])} /></label>
        <button className="btn" onClick={() => window.confirm(`Delete ${h.city}?`) && run(() => api(`/hotels/${h.id}`, { method: 'DELETE' }))}>Delete</button></div>)}
    </>
  );
}

function Rooms({ hotelId }) {
  const { data, reload } = useData(`/hotels/${hotelId}`);
  const [msg, run] = useAction(reload);
  const save = (room) => (e) => {
    e.preventDefault();
    const v = { ...Object.fromEntries(new FormData(e.currentTarget)), hotelId };
    run(() => api(room ? `/rooms/${room.id}` : '/rooms', { method: room ? 'PUT' : 'POST', body: check(roomSchema, v) }));
  };
  return (
    <div><h3>Rooms</h3><p role="status">{msg}</p>
      {[...(data?.rooms ?? []), null].map((r) => <form className="inline" key={r?.id ?? 'new'} onSubmit={save(r)}>
        <input name="name" placeholder="Room name" aria-label="Room name" defaultValue={r?.name} />
        <input name="priceInr" placeholder="Price ₹" aria-label="Price" defaultValue={r?.price_inr} />
        <input name="capacity" placeholder="Capacity" aria-label="Capacity" defaultValue={r?.capacity} />
        <input name="totalRooms" placeholder="How many" aria-label="Total rooms" defaultValue={r?.total_rooms} />
        <button className="btn">{r ? 'Save' : 'Add'}</button>
        {r && <button type="button" className="btn" onClick={() => run(() => api(`/rooms/${r.id}`, { method: 'DELETE' }))}>Delete</button>}
      </form>)}
    </div>
  );
}

function Desk() {
  const bookings = useData('/admin/bookings');
  const enquiries = useData('/admin/enquiries');
  const issues = useData('/admin/import-issues');
  const [msg, run] = useAction(() => { bookings.reload(); enquiries.reload(); });
  return (
    <>
      <p role="status">{msg}</p>
      <h3>Latest bookings</h3>
      {bookings.data?.map((b) => <div className="row" key={b.id}><b>#{b.id} {b.guest_name}</b><span>{b.city} · {b.room_name}</span><span>{b.check_in} → {b.check_out}</span>
        <select aria-label="Status" value={b.status} onChange={(e) => run(() => api(`/bookings/${b.id}`, { method: 'PATCH', body: { status: e.target.value } }))}>
          {['confirmed', 'checked_in', 'checked_out', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select></div>)}
      <h3>Enquiries</h3>
      {enquiries.data?.map((q) => <div className="row" key={q.id}><b>{q.name}</b><span>{q.email} {q.phone}</span><span>{q.message}</span>
        {q.handled ? <span>Done</span> : <button className="btn" onClick={() => run(() => api(`/admin/enquiries/${q.id}`, { method: 'PATCH' }))}>Mark done</button>}</div>)}
      <h3>Rejected import records</h3>
      {issues.data?.map((i) => <div className="row" key={i.id}><b>{i.reason}</b><span>{i.raw.hotel}: {i.raw.checkIn} → {i.raw.checkOut}</span></div>)}
    </>
  );
}

const TABS = { Dashboard, Hotels, 'Front desk': Desk };
export default function Admin() {
  const { user, ready } = useAuth();
  const [tab, setTab] = useState('Dashboard');
  if (!ready) return <p className="page">Loading…</p>;
  if (user?.role !== 'admin') return <Navigate to="/login" replace />;
  const View = TABS[tab];
  return (
    <main className="page"><h1>Front <em>desk</em></h1>
      <div className="inline">{Object.keys(TABS).map((t) => <button key={t} className={`btn ${t === tab ? 'rose' : ''}`} onClick={() => setTab(t)}>{t}</button>)}</div>
      <View />
    </main>
  );
}
