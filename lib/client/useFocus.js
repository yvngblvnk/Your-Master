// FRONT END: keeps track of whether THIS device is the one in control.
// Opening or returning to the app claims control; the other device then locks itself.
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';

function getDeviceId() {
  try {
    let id = localStorage.getItem('ym_device');
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
      localStorage.setItem('ym_device', id);
    }
    return id;
  } catch { return 'device-' + Math.random().toString(36).slice(2, 12); }
}

export function useFocus(enabled) {
  const [active, setActive] = useState(true);
  const [deviceId, setDeviceId] = useState(null);
  const idRef = useRef(null);

  const claim = useCallback(async () => {
    try { await api.claim(idRef.current); setActive(true); } catch {}
  }, []);

  useEffect(() => {
    if (!enabled) return;
    idRef.current = getDeviceId();
    setDeviceId(idRef.current);
    claim();
    const wake = () => document.visibilityState === 'visible' && claim();
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      try { const r = await api.focus(); if (r.deviceId) setActive(r.deviceId === idRef.current); } catch {}
    };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('focus', wake);
    const t = setInterval(check, 4000);
    return () => { document.removeEventListener('visibilitychange', wake); window.removeEventListener('focus', wake); clearInterval(t); };
  }, [enabled, claim]);

  return { active, claim, deviceId };
}
