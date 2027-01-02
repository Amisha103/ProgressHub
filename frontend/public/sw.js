// Needed for installing the app and for notifications on Android.
// Nothing is cached, so users always get the latest deployment.
self.addEventListener('fetch', () => {})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow('/dashboard'))
})
