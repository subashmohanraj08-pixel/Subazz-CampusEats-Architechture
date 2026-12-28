import { Link } from 'react-router-dom';
import { inr } from '../api.js';

// Sample photos until the front desk uploads each hotel's own.
const PHOTO = { sea: 'stay-kerala', backwater: 'stay-kerala', hills: 'stay-mountain', snow: 'stay-mountain' };

export const Cover = ({ hotel }) => hotel.image_id
  ? <img className="scene" src={`/api/images/${hotel.image_id}`} alt={hotel.name} loading="lazy" />
  : <img className="scene" src={`/${PHOTO[hotel.terrain] ?? 'stay-heritage'}.jpg`} alt={`${hotel.city} stay (sample photo)`} loading="lazy" />;

export default function HotelCard({ hotel }) {
  return (
    <Link to={`/hotels/${hotel.id}`} className="card">
      <Cover hotel={hotel} />
      <div><h3>{hotel.city}</h3><p>{hotel.state} · {hotel.rating ? `★ ${hotel.rating}` : 'New'}</p>
        <p><strong>{inr(hotel.from_price ?? 0)}</strong> / night onwards</p></div>
    </Link>
  );
}
