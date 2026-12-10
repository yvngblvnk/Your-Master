// BACKEND: GET /api/sessions?from=&to=   POST /api/sessions { side }
import { NextResponse } from 'next/server';
import { authed } from '@/lib/server/supabase';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

// Sessions that overlap [from, to], plus whichever timer is running right now.
export async function GET(req) {
  const auth = await authed();
  if (!auth) return fail('Not signed in', 401);
  const q = new URL(req.url).searchParams;
  const from = new Date(q.get('from')), to = new Date(q.get('to'));
  if (isNaN(from) || isNaN(to)) return fail('Invalid date range');

  const { data, error } = await auth.db.from('sessions').select('*')
    .lt('started_at', to.toISOString())
    .or(`ended_at.is.null,ended_at.gt.${from.toISOString()}`)
    .order('started_at');
  if (error) return fail(error.message, 500);
  const { data: running } = await auth.db.from('sessions').select('*').is('ended_at', null).limit(1);
  return NextResponse.json({ sessions: data, open: running?.[0] ?? null });
}

// A tap. Saves the running timer; starts the tapped side unless it was already running.
export async function POST(req) {
  const auth = await authed();
  if (!auth) return fail('Not signed in', 401);
  const { side, deviceId } = await req.json().catch(() => ({}));
  if (!['god', 'world'].includes(side)) return fail('side must be "god" or "world"');

  // Only the device in focus may start or stop timers.
  const { data: focus } = await auth.db.from('device_focus').select('device_id').maybeSingle();
  if (focus && focus.device_id !== deviceId) return fail('Another device is in control. Tap "Use this device" to take over.', 409);

  const now = new Date().toISOString();
  const { data: running } = await auth.db.from('sessions').select('*').is('ended_at', null);
  if (running?.length) {
    const { error } = await auth.db.from('sessions').update({ ended_at: now }).is('ended_at', null);
    if (error) return fail(error.message, 500);
    if (running.some(s => s.side === side)) return NextResponse.json({ open: null });
  }
  const { data, error } = await auth.db.from('sessions').insert({ side, started_at: now }).select().single();
  if (error) return fail(error.message, 500);
  return NextResponse.json({ open: data });
}
