self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

function readPayload(event) {
  if (!event.data) return {}
  try {
    return event.data.json()
  } catch {
    try {
      return { body: event.data.text() }
    } catch {
      return {}
    }
  }
}

self.addEventListener('push', (event) => {
  const payload = readPayload(event)
  const title = payload.title || 'Tawqeet'
  const body = payload.body || ''
  const data = {
    url: '/notifications',
    notificationId: payload.notificationId || payload.id || '',
    type: payload.type || '',
    referenceId: payload.referenceId || '',
  }

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of windows) {
      client.postMessage({ type: 'web-push', payload })
    }
    const visible = windows.some((client) => client.visibilityState === 'visible' || client.focused)
    if (visible) return
    await self.registration.showNotification(title, {
      body,
      data,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: data.notificationId || undefined,
    })
  })())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = (event.notification.data && event.notification.data.url) || '/notifications'
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of windows) {
      if ('focus' in client) {
        await client.focus()
        if ('navigate' in client) await client.navigate(target)
        return
      }
    }
    await self.clients.openWindow(target)
  })())
})
