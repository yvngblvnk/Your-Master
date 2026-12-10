export default function manifest() {
  return {
    id: '/',
    name: 'Your Master',
    short_name: 'Your Master',
    description: 'See where your hours go: to God, or to the world.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#101516',
    theme_color: '#101516',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
