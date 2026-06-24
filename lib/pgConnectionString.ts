/**
 * pg-connection-string v2 treats sslmode=require|prefer|verify-ca like verify-full and logs a
 * deprecation warning. For Prisma CLI / migrate we normalize to verify-full when a remote URL
 * uses those aliases or omits sslmode.
 * @see https://www.postgresql.org/docs/current/libpq-ssl.html
 */
export function normalizePgConnectionString(url: string | undefined): string | undefined {
  if (!url) return url;
  try {
    const u = new URL(url);
    const host = u.hostname;
    const isLocal =
      host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local');
    const mode = u.searchParams.get('sslmode');
    if (isLocal && (mode === 'disable' || mode === 'allow' || !mode)) {
      return url;
    }
    const aliasModes = ['prefer', 'require', 'verify-ca'];
    if (!mode || aliasModes.includes(mode)) {
      u.searchParams.set('sslmode', 'verify-full');
    }
    return u.toString();
  } catch {
    return url;
  }
}

/**
 * For `pg.Pool` / node-pg: strip `sslmode` from remote URLs so pg-connection-string does not
 * emit the v2 deprecation warning. TLS is still used via `ssl: { rejectUnauthorized: false }`
 * on the Pool (see lib/prisma.ts). Local URLs unchanged.
 */
export function connectionStringForPgPool(url: string | undefined): string | undefined {
  const normalized = normalizePgConnectionString(url);
  if (!normalized) return normalized;
  try {
    const u = new URL(normalized);
    const host = u.hostname;
    const isLocal =
      host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local');
    if (isLocal) return normalized;
    u.searchParams.delete('sslmode');
    return u.toString();
  } catch {
    return normalized;
  }
}
