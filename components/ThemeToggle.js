'use client';
import { useEffect, useState } from 'react';

export default function ThemeToggle({ className }) {
  const [theme, setTheme] = useState('dark');
  useEffect(() => setTheme(document.documentElement.dataset.theme || 'dark'), []);

  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('ym_theme', next); } catch {}
    setTheme(next);
  };
  return <button className={className} onClick={flip}>{theme === 'dark' ? 'Light' : 'Dark'}</button>;
}
