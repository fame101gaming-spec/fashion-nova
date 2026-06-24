'use server';

import { redirect } from 'next/navigation';

/**
 * @deprecated Prefer linking to `/open-live-support-password` (GET sets cookie + redirect reliably).
 * Kept for any programmatic callers.
 */
export async function openLiveSupportForPasswordReset() {
  redirect('/open-live-support-password');
}
