// Notification click handler imported into the unified PWA Service Worker
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const period = event.notification?.data?.period || 'morning';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({ type: 'OPEN_ADHKAR_PERIOD', period });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
      return undefined;
    })
  );
});
