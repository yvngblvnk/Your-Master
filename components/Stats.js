'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client/api';
import { range, buckets, label, axisLabel, total, hm } from '@/lib/client/time';

const NAMES = { day: 'Day', week: 'Week', month: 'Month', year: 'Year' };
const UNIT = { day: 'today', week: 'this week', month: 'this month', year: 'this year' };

export default function Stats({ notify }) {
  const [period, setPeriod] = useState('day');
  const [offset, setOffset] = useState(0);
  const [list, setList] = useState(null);
  const [a, b] = range(period, offset);

  useEffect(() => {
    let live = true;
    setList(null);
    api.sessions(a, b)
      .then(r => live && setList(r.sessions))
      .catch(e => { notify(e.message); live && setList([]); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, offset]);

  if (!list) return <div className="stats"><p className="empty">Loading…</p></div>;

  const g = total(list, 'god', a, b), w = total(list, 'world', a, b), all = g + w;
  const pct = all ? Math.round(g / all * 100) : 0;
  const verdict = !all ? `Nothing recorded ${offset === 0 ? UNIT[period] : 'for this period'}.`
    : g === w ? 'God and the world got equal time.'
    : g > w ? `Most of your hours went to God: ${pct}%.`
    : `Most of your hours went to the world: ${100 - pct}%.`;
  const bks = buckets(period, a, b).map(([s, e]) => ({ s, g: total(list, 'god', s, e), w: total(list, 'world', s, e) }));
  const max = Math.max(1, ...bks.map(x => x.g + x.w));
  const pick = p => { setPeriod(p); setOffset(0); };

  return (
    <div className="stats">
      <div className="tabs" role="group" aria-label="Period">
        {Object.keys(NAMES).map(k => <button key={k} aria-pressed={k === period} onClick={() => pick(k)}>{NAMES[k]}</button>)}
      </div>
      <div className="pager">
        <button aria-label="Previous" onClick={() => setOffset(offset - 1)}>‹</button>
        <span>{label(period, a, b, offset)}</span>
        <button aria-label="Next" disabled={offset >= 0} onClick={() => setOffset(offset + 1)}>›</button>
      </div>
      <p className="verdict">{verdict}</p>
      <div className="pair">
        <div className="g"><b>{hm(g)}</b><small>With God</small></div>
        <div className="w"><b>{hm(w)}</b><small>With the world</small></div>
      </div>
      <div className="split" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      <div className="chart" role="img" aria-label="Hours over the period">
        {bks.map((x, i) => (
          <div className="col" key={i}>
            <i className="w" style={{ height: `${x.w / max * 100}%` }} />
            <i className="g" style={{ height: `${x.g / max * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="labels">{bks.map((x, i) => <span key={i}>{axisLabel(period, x.s, i)}</span>)}</div>
      <div className="legend">
        <span><i style={{ background: 'var(--accent)' }} />God</span>
        <span><i style={{ background: 'var(--muted)' }} />World</span>
      </div>
    </div>
  );
}
