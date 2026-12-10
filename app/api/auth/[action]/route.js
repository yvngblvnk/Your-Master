// BACKEND: GET /api/auth/me, POST /api/auth/login | signup | logout
import { NextResponse } from 'next/server';
import { anon, authed, setSession, clearSession } from '@/lib/server/supabase';

const json = (body, status = 200) => NextResponse.json(body, { status });

export async function GET(_req, { params }) {
  const { action } = await params;
  if (action !== 'me') return json({ error: 'Not found' }, 404);
  const auth = await authed();
  return auth ? json({ user: { email: auth.user.email } }) : json({ error: 'Not signed in' }, 401);
}

export async function POST(req, { params }) {
  const { action } = await params;
  if (action === 'logout') { await clearSession(); return json({ ok: true }); }
  if (action !== 'login' && action !== 'signup') return json({ error: 'Not found' }, 404);

  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) return json({ error: 'Email and password are required' }, 400);

  const sb = anon();
  const { data, error } = action === 'login'
    ? await sb.auth.signInWithPassword({ email, password })
    : await sb.auth.signUp({ email, password });
  if (error) return json({ error: error.message }, action === 'login' ? 401 : 400);
  if (!data.session) return json({ message: 'Check your email to confirm, then sign in.' });

  await setSession(data.session);
  return json({ user: { email: data.user.email } });
}
