const DAY = 864e5;
export const nightsBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

// Range is [from, to): `to` is not counted. Revenue is spread evenly over the nights of a stay.
export function computeMetrics({ bookings, totalRooms, from, to }) {
  const days = nightsBetween(from, to);
  let sold = 0, revenue = 0;
  for (const b of bookings) {
    if (b.status === 'cancelled') continue;
    const stay = nightsBetween(b.check_in, b.check_out);
    const overlap = nightsBetween(b.check_in > from ? b.check_in : from, b.check_out < to ? b.check_out : to);
    if (stay <= 0 || overlap <= 0) continue;
    sold += overlap * b.rooms;
    revenue += (Number(b.amount_inr) / stay) * overlap;
  }
  const available = totalRooms * Math.max(days, 0);
  const round = (n) => Math.round(n * 100) / 100;
  return {
    from, to, availableRoomNights: available, soldRoomNights: sold, revenueInr: round(revenue),
    occupancyRate: available ? round((sold / available) * 100) : 0,
    adr: sold ? round(revenue / sold) : 0,
    revpar: available ? round(revenue / available) : 0
  };
}
