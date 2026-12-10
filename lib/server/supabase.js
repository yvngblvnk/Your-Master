// BACKEND ONLY: the one place that talks to Supabase.
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;
const base = { auth: { persistSession: false } };
const cookieOpts = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 };

export const anon = () => createClient(url, key, base);
const asUser = token => createClient(url, key, { ...base, global: { headers: { Authorization: `Bearer ${token}` } } });

export async function setSession(s) {
  const c = await cookies();
  c.set('ym_at', s.access_token, cookieOpts);
  c.set('ym_rt', s.refresh_token, cookieOpts);
}
export async function clearSession() {
  const c = await cookies();
  c.delete('ym_at'); c.delete('ym_rt');
}

// Returns { db, user } for the signed-in person, or null. Queries run as that
// person, so the row-level security rules in supabase.sql apply.
export async function authed() {
  const c = await cookies();
  const at = c.get('ym_at')?.value, rt = c.get('ym_rt')?.value;
  if (at) {
    const { data } = await anon().auth.getUser(at);
    if (data?.user) return { db: asUser(at), user: data.user };
  }
  if (rt) {
    const { data } = await anon().auth.refreshSession({ refresh_token: rt });
    if (data?.session) { await setSession(data.session); return { db: asUser(data.session.access_token), user: data.session.user }; }
  }
  return null;
}
