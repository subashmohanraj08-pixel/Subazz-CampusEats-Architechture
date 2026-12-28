import { useSearchParams } from 'react-router-dom';
import HotelCard from '../components/HotelCard.jsx';
import useData from '../useData.js';

const TERRAINS = ['sea', 'hills', 'backwater', 'desert', 'heritage', 'snow', 'river', 'city'];

export default function Destinations() {
  const [params, setParams] = useSearchParams();
  const { data, error } = useData(`/hotels?${params}`);
  const apply = (e) => {
    e.preventDefault();
    setParams([...new FormData(e.currentTarget)].filter(([, v]) => v));
  };
  const field = (name, label, type = 'text') => <label>{label}<input name={name} type={type} defaultValue={params.get(name) || ''} /></label>;
  return (
    <main>
      <section className="banner arch"><img className="banner-bg" src="/explore.jpg" alt="" /><img className="banner-arch" src="/explore.jpg" alt="Jaipur palace seen through a carved arch" />
        <div><h1>Explore <em>India</em></h1><p>Backwaters · Beaches · Hills · Palaces · Snow</p></div></section>
      <section className="page">
        <form className="filters glass" onSubmit={apply} key={params.toString()}>
          {field('q', 'City or state')}{field('checkIn', 'Check in', 'date')}{field('checkOut', 'Check out', 'date')}
          {field('guests', 'Guests', 'number')}{field('maxPrice', 'Max ₹ / night', 'number')}
          <label>Landscape<select name="terrain" defaultValue={params.get('terrain') || ''}><option value="">All</option>{TERRAINS.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Sort<select name="sort" defaultValue={params.get('sort') || ''}><option value="">Featured</option><option value="price">Price</option><option value="rating">Rating</option></select></label>
          <button className="btn rose">Search</button>
          <button type="button" className="btn" onClick={() => setParams({})}>Clear</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        {!data && !error && <p>Loading…</p>}
        {data?.length === 0 && <p>No stays match. Try other filters.</p>}
        <div className="grid">{data?.map((h) => <HotelCard key={h.id} hotel={h} />)}</div>
      </section>
    </main>
  );
}
