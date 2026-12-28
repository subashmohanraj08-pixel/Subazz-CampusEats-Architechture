import { Link } from 'react-router-dom';
import Scene from './Scene.jsx';
import { inr } from '../api.js';

export const Cover = ({ hotel }) => hotel.image_id
  ? <img className="scene" src={`/api/images/${hotel.image_id}`} alt={hotel.name} loading="lazy" />
  : <Scene terrain={hotel.terrain} />;

export default function HotelCard({ hotel }) {
  return (
    <Link to={`/hotels/${hotel.id}`} className="card">
      <Cover hotel={hotel} />
      <div><h3>{hotel.city}</h3><p>{hotel.state} · {hotel.rating ? `★ ${hotel.rating}` : 'New'}</p>
        <p><strong>{inr(hotel.from_price ?? 0)}</strong> / night onwards</p></div>
    </Link>
  );
}
