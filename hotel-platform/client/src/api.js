let accessToken = null; // kept in memory only; the refresh token is an httpOnly cookie
let refreshing = null;
export const setToken = (t) => { accessToken = t; };

export function refreshSession() {
  refreshing ??= fetch('/api/auth/refresh', { method: 'POST' })
    .then(async (r) => { if (!r.ok) return null; const s = await r.json(); accessToken = s.accessToken; return s; })
    .catch(() => null)
    .finally(() => { refreshing = null; });
  return refreshing;
}

export async function api(path, { method = 'GET', body, retry = true } = {}) {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    method,
    headers: { ...(body && !isForm && { 'Content-Type': 'application/json' }), ...(accessToken && { Authorization: `Bearer ${accessToken}` }) },
    body: body && !isForm ? JSON.stringify(body) : body
  });
  if (res.status === 401 && retry && !path.startsWith('/auth/') && (await refreshSession())) return api(path, { method, body, retry: false });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.details?.[0]?.message || data.error || 'Request failed');
  return data;
}

// Same rules as the server.
export function check(schema, values) {
  const r = schema.safeParse(values);
  if (!r.success) throw new Error(r.error.issues[0].message);
  return r.data;
}
export const inr = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
