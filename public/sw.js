// ============================================================================
// public/sw.js — Service Worker Background Web Push YehezkielHub (Android & iOS)
// ============================================================================

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Menerima Push Notification dari Server meskipun browser sedang ditutup total
self.addEventListener('push', (event) => {
  let payload = {
    title: 'YehezkielHub',
    body: 'Anda memiliki pembaruan notifikasi baru dari persekutuan.',
    url: '/'
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  const options = {
    body: payload.body,
    icon: '/logo.jpg',
    badge: '/logo.jpg',
    vibrate: [200, 100, 200],
    tag: payload.tag || 'yehezkielhub-bg-push',
    renotify: true,
    data: { url: payload.url || '/' }
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

// Membuka aplikasi YehezkielHub saat notifikasi layar kunci diketuk pengguna
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
