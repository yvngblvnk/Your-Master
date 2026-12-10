'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/client/api';
import { useFocus } from '@/lib/client/useFocus';
import { useInstall } from '@/lib/client/useInstall';
import AuthForm from '@/components/AuthForm';
import Tracker from '@/components/Tracker';
import Stats from '@/components/Stats';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [view, setView] = useState('track');
  const [msg, setMsg] = useState('');

  const notify = useCallback(m => { setMsg(m); setTimeout(() => setMsg(''), 5000); }, []);
  const focus = useFocus(!!user);
  const install = useInstall(notify);
  useEffect(() => { api.me().then(r => setUser(r.user)).catch(() => setUser(null)); }, []);
  const signOut = async () => { await api.logout(); setUser(null); };

  if (user === undefined) return null;
  const tab = (id, text) => <button aria-current={view === id ? 'page' : undefined} onClick={() => setView(id)}>{text}</button>;

  return (
    <div id="app">
      {user ? (
        <>
          <main>
            {view === 'track'
              ? <Tracker notify={notify} active={focus.active} takeOver={focus.claim} deviceId={focus.deviceId} />
              : <Stats notify={notify} />}
          </main>
          <nav>
            {tab('track', 'Track')}{tab('stats', 'Stats')}<ThemeToggle />
            {install.canInstall && <button onClick={install.run}>Install</button>}
            <button onClick={signOut}>Sign out</button>
          </nav>
        </>
      ) : (
        <main>
          <ThemeToggle className="fab" />
          {install.canInstall && <button className="fab left" onClick={install.run}>Install</button>}
          <AuthForm onSignedIn={setUser} notify={notify} />
        </main>
      )}
      <div id="toast" role="status" style={{ display: msg ? 'block' : 'none' }}>{msg}</div>
    </div>
  );
}
