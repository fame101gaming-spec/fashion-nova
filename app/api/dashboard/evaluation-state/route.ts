import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getEvaluationSessionState } from '@/lib/evaluationSessionState';

export const dynamic = 'force-dynamic';

/**
 * Returns real wallet balance, active hold (reserved amount), assigned product,
 * and expected commission — same logic as evaluation completion (for refresh / re-login).
 */
export async function GET() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  if (!sessionId || sessionId === 'active') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const state = await getEvaluationSessionState(sessionId);
    return NextResponse.json(state);
  } catch {
    return NextResponse.json({ error: 'Failed to load evaluation state' }, { status: 500 });
  }
}
