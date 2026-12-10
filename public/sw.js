// Minimal service worker: lets browsers treat the site as an installable app.
// The app needs the network for your data, so it passes everything straight through.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
