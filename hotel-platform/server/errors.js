export class HttpError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}
export function parse(schema, data) {
  const r = schema.safeParse(data ?? {});
  if (!r.success) {
    throw new HttpError(400, 'Validation failed', r.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })));
  }
  return r.data;
}
export function intParam(v) {
  if (!/^\d{1,9}$/.test(String(v))) throw new HttpError(400, 'Invalid id');
  return Number(v);
}
