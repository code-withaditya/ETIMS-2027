// Minimal no-op service worker to prevent 404 errors
// This file intentionally left empty — no PWA features are active.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', () => self.clients.claim());
