import { Poppins } from 'next/font/google';
import './globals.css';

const poppins = Poppins({ weight: ['500', '600', '700', '800'], subsets: ['latin'] });

export const metadata = {
  title: 'Your Master',
  description: 'See where your hours go: to God, or to the world.',
  appleWebApp: { capable: true, title: 'Your Master', statusBarStyle: 'default' },
};
export const viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#101516' },
    { media: '(prefers-color-scheme: light)', color: '#F3F3E7' },
  ],
};

// Runs before the page paints: picks the theme, and catches the browser's install offer early.
const themeScript =
  "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__ymPrompt=e;window.dispatchEvent(new Event('ym-installable'))});try{var t=localStorage.getItem('ym_theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className={poppins.className}>{children}</body>
    </html>
  );
}
