// One JSON line per event, searchable in Vercel logs.
export function log(event, data = {}) {
  if (process.env.NODE_ENV === 'test') return;
  console.log(JSON.stringify({ at: new Date().toISOString(), event, ...data }));
}
