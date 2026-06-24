import prisma from '@/lib/prisma';
import { balanceTierFromDbRow, type BalanceTierConfig } from '@/lib/commissionRates';

/**
 * SystemConfig (id: 'main') is a singleton whose tier/price fields are effectively static
 * (not mutated by app code — only defaults + admin DB patches). To cut a DB round-trip on
 * every evaluation allocation, the resolved tier is memoized in-process for a short TTL.
 *
 * Important: this caches the *resolved* BalanceTierConfig so Prisma.Decimal instances stay
 * intact (no JSON serialization) — business math (`.gte`, `.lt`, price bands) is unchanged.
 * On serverless the cache is per warm instance; cold starts always read fresh, and admin
 * writes call `invalidateBalanceTierCache()` to drop it immediately within the same process.
 */
const TIER_CACHE_TTL_MS = 60_000;

let cached: { value: BalanceTierConfig; expiresAt: number } | null = null;

export function invalidateBalanceTierCache(): void {
  cached = null;
}

export async function loadBalanceTierConfig(): Promise<BalanceTierConfig> {
  const now = Date.now();
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const row = await prisma.systemConfig.findUnique({
    where: { id: 'main' },
    select: {
      highBalanceThreshold: true,
      highBalanceMinProductPrice: true,
      highBalanceCommissionPercent: true,
      normalMinProductPrice: true,
      normalMaxProductPrice: true,
      highBalanceGeneralMaxProductPrice: true,
    },
  });

  const value = balanceTierFromDbRow(row);
  cached = { value, expiresAt: now + TIER_CACHE_TTL_MS };
  return value;
}
