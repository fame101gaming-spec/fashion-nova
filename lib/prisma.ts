import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { connectionStringForPgPool } from '@/lib/pgConnectionString';

// DATABASE_URL = Prisma Data Proxy (postgres://...@db.prisma.io:5432).
// Prisma 7 schema has no `url` in datasource, so an adapter is required.
// pg.Pool with max:1 keeps connections minimal on Vercel serverless.
//
// Prisma proxy / cold starts often exceed 10s from Vercel build & lambdas — override with PG_CONNECTION_TIMEOUT_MS.
const prismaClientSingleton = () => {
  const connectionTimeoutMillis = (() => {
    const fromEnv = Number.parseInt(process.env.PG_CONNECTION_TIMEOUT_MS ?? '', 10);
    if (!Number.isNaN(fromEnv) && fromEnv > 0) return fromEnv;
    return process.env.VERCEL ? 60_000 : 15_000;
  })();
  const pool = new pg.Pool({
    connectionString: connectionStringForPgPool(process.env.DATABASE_URL),
    ssl: { rejectUnauthorized: false },
    max: 1,
    idleTimeoutMillis: 5000,
    connectionTimeoutMillis,
    keepAlive: true,
  });
  const adapter = new PrismaPg(pool as unknown as ConstructorParameters<typeof PrismaPg>[0]);
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
};

declare global {
  // eslint-disable-next-line no-var
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

// Singleton — reused across warm Vercel serverless containers
const prisma: PrismaClient = globalThis.prisma ?? prismaClientSingleton();
globalThis.prisma = prisma;

export default prisma;
