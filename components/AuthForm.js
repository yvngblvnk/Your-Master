'use client';
import { useState } from 'react';
import { api } from '@/lib/client/api';

export default function AuthForm({ onSignedIn, notify }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const go = async kind => {
    try {
      const r = await api[kind]({ email, password });
      r.user ? onSignedIn(r.user) : notify(r.message);
    } catch (e) { notify(e.message); }
  };

  return (
    <form className="auth" onSubmit={e => { e.preventDefault(); go('login'); }}>
      <h1>Your<br />Master</h1>
      <p>See where your hours go: to God, or to the world.</p>
      <input type="email" placeholder="Email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password (6+ characters)" autoComplete="current-password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} />
      <div className="row">
        <button className="main" type="submit">Sign in</button>
        <button type="button" onClick={e => e.currentTarget.form.reportValidity() && go('signup')}>Create account</button>
      </div>
    </form>
  );
}
