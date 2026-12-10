// FRONT END: "Install app" logic. canInstall is false once the app is installed.
import { useCallback, useEffect, useState } from 'react';

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function useInstall(notify) {
  const [evt, setEvt] = useState(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (standalone()) return; // already running as an installed app: never show the button
    setIos(isIos());
    setEvt(window.__ymPrompt || null); // captured early by the script in layout.js
    const ready = () => setEvt(window.__ymPrompt || null);
    const installed = () => { window.__ymPrompt = null; setEvt(null); setIos(false); };
    window.addEventListener('ym-installable', ready);
    window.addEventListener('appinstalled', installed);
    return () => { window.removeEventListener('ym-installable', ready); window.removeEventListener('appinstalled', installed); };
  }, []);

  const run = useCallback(async () => {
    if (evt) {
      evt.prompt();
      await evt.userChoice.catch(() => {});
      window.__ymPrompt = null; setEvt(null); // the browser's prompt can only be used once
    } else {
      notify('On iPhone or iPad: tap the Share button, then "Add to Home Screen".');
    }
  }, [evt, notify]);

  return { canInstall: !!evt || ios, run };
}
