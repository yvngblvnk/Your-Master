'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/client/api';
import { range, total, clock, hm } from '@/lib/client/time';

const NAMES = { god: 'God', world: 'World' };

export default function Tracker({ notify, active, takeOver, deviceId }) {
  const [data, setData] = useState({ sessions: [], open: null });
  const [, setTick] = useState(0);

  const load = useCallback(async () => {
    const [a, b] = range('day', 0);
    try { setData(await api.sessions(a, b)); } catch (e) { notify(e.message); }
  }, [notify]);

  useEffect(() => {
    load();
    const t = setInterval(() => setTick(n => n + 1), 1000); // re-draw the clock every second
    const p = setInterval(load, 30000);                      // pick up changes from the other device
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearInterval(t); clearInterval(p); document.removeEventListener('visibilitychange', onVisible); };
  }, [load]);

  useEffect(() => { if (active) load(); }, [active, load]); // just took over: fetch the latest

  const tap = async side => { try { await api.tap(side, deviceId); await load(); } catch (e) { notify(e.message); } };

  const [a, b] = range('day', 0);
  const { sessions, open } = data;
  const all = open && !sessions.some(s => s.id === open.id) ? [...sessions, open] : sessions;
  const running = open?.side;

  const half = side => {
    const state = !running ? 'idle' : running === side ? 'on' : 'off';
    const ms = state === 'on' ? Date.now() - new Date(open.started_at) : 0;
    const today = hm(total(all, side, a, b));
    return (
      <section className={`half ${side} ${state}`}>
        {state === 'idle' && <button className="fill" onClick={() => tap(side)} aria-label={`Start ${NAMES[side]}`} />}
        <div className="big" aria-hidden={state === 'off'}>
          <h2>{NAMES[side]}</h2>
          <div className="clock">{clock(ms)}</div>
          <div className="sub">{state === 'on' ? <><span className="dot" />Tracking</> : 'Tap to start'}</div>
          <div className="total">Today: {today}</div>
          {state === 'on' && <button className="stop" onClick={() => tap(side)}>Stop</button>}
        </div>
        <button className="strip" tabIndex={state === 'off' ? 0 : -1} onClick={() => tap(side)}>
          <span>Switch to {NAMES[side]}</span><span>{today}</span>
        </button>
      </section>
    );
  };

  return (
    <div className="halves">
      {half('god')}{half('world')}
      {!active && (
        <div className="lock" role="alert">
          <h2>On your other device</h2>
          <p>{open ? `${NAMES[open.side]} is being tracked there. Your hours are safe.` : 'Your other device is in control right now.'}</p>
          <button onClick={takeOver}>Use this device</button>
        </div>
      )}
    </div>
  );
}
