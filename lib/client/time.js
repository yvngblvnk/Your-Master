// FRONT END: date maths for the clock and the stats screens.
export const pad = n => String(n).padStart(2, '0');
export const clock = ms => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 3600)}:${pad(Math.floor(t % 3600 / 60))}:${pad(t % 60)}`; };
export const hm = ms => { const m = Math.round(ms / 60000); return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`; };

export function range(p, off) {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth(), d = n.getDate();
  if (p === 'day') return [new Date(y, m, d + off), new Date(y, m, d + off + 1)];
  if (p === 'week') { const k = (n.getDay() + 6) % 7; return [new Date(y, m, d - k + off * 7), new Date(y, m, d - k + off * 7 + 7)]; }
  if (p === 'month') return [new Date(y, m + off, 1), new Date(y, m + off + 1, 1)];
  return [new Date(y + off, 0, 1), new Date(y + off + 1, 0, 1)];
}
export function buckets(p, a, b) {
  const out = []; let c = new Date(a);
  while (c < b) {
    const nx = p === 'day' ? new Date(c.getFullYear(), c.getMonth(), c.getDate(), c.getHours() + 1)
      : p === 'year' ? new Date(c.getFullYear(), c.getMonth() + 1, 1)
      : new Date(c.getFullYear(), c.getMonth(), c.getDate() + 1);
    out.push([c, nx]); c = nx;
  }
  return out;
}
export function label(p, a, b, off) {
  const short = { day: 'numeric', month: 'short' };
  if (p === 'day') return off === 0 ? 'Today' : off === -1 ? 'Yesterday' : a.toLocaleDateString(undefined, { weekday: 'short', ...short });
  if (p === 'week') return off === 0 ? 'This week' : `${a.toLocaleDateString(undefined, short)} – ${new Date(b - 1).toLocaleDateString(undefined, short)}`;
  if (p === 'month') return a.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  return String(a.getFullYear());
}
export function axisLabel(p, s, i) {
  if (p === 'day') return i % 6 === 0 ? i : '';
  if (p === 'week') return s.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
  if (p === 'month') return (s.getDate() - 1) % 5 === 0 ? s.getDate() : '';
  return s.toLocaleDateString(undefined, { month: 'short' }).slice(0, 1);
}
// How many ms of a session fall inside [a, b]. A running session counts up to now.
const overlap = (s, a, b) => Math.max(0, Math.min(s.ended_at ? new Date(s.ended_at) : new Date(), b) - Math.max(new Date(s.started_at), a));
export const total = (list, side, a, b) => list.filter(s => s.side === side).reduce((t, s) => t + overlap(s, a, b), 0);
