const prod = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

export function config() {
  const jwtSecret = process.env.JWT_SECRET || (prod ? '' : 'dev-only-secret-not-for-production');
  if (prod && jwtSecret.length < 32) throw new Error('JWT_SECRET must be set (32+ characters)');
  return { prod, jwtSecret, databaseUrl: process.env.DATABASE_URL || process.env.POSTGRES_URL };
}
