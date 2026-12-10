// BACKEND: GET /api/device (who is in focus?)   POST /api/device { deviceId } (take focus)
import { NextResponse } from 'next/server';
import { authed } from '@/lib/server/supabase';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

export async function GET() {
  const auth = await authed();
  if (!auth) return fail('Not signed in', 401);
  const { data } = await auth.db.from('device_focus').select('device_id').maybeSingle();
  return NextResponse.json({ deviceId: data?.device_id ?? null });
}

export async function POST(req) {
  const auth = await authed();
  if (!auth) return fail('Not signed in', 401);
  const { deviceId } = await req.json().catch(() => ({}));
  if (typeof deviceId !== 'string' || deviceId.length < 8 || deviceId.length > 64) return fail('Invalid device id');
  const { error } = await auth.db.from('device_focus')
    .upsert({ user_id: auth.user.id, device_id: deviceId, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) return fail(error.message, 500);
  return NextResponse.json({ deviceId });
}
