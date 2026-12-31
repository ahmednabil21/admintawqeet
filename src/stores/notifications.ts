import { defineStore } from 'pinia'
import { ref } from 'vue'
import { notificationsApi } from '@/api/notifications'
import type { NotificationItem, ReceiveNotificationPayload } from '@/api/types'
import { createNotificationsHub } from '@/realtime/notificationsHub'
import { handleIncomingAlert, listenForPushMessages } from '@/realtime/webPush'

export const useNotificationsStore = defineStore('notifications', () => {
  const unread = ref(0)
  const items = ref<NotificationItem[]>([])
  const socketConnected = ref(false)
  let timer: number | undefined
  let hub: ReturnType<typeof createNotificationsHub> | null = null
  let activeToken = ''
  let stopping = false
  let stopPushListen: (() => void) | null = null

  function setUnread(count: number) {
    unread.value = Math.max(0, count)
  }

  function upsert(item: NotificationItem) {
    items.value = [item, ...items.value.filter((row) => row.id !== item.id)]
  }

  async function refresh() {
    try {
      const result = await notificationsApi.unreadCount()
      unread.value = result.count
    } catch {
      unread.value = 0
    }
  }

  async function loadItems() {
    try {
      items.value = await notificationsApi.list()
    } catch {
      /* keep current list; REST remains fallback */
    }
  }

  function applyIncoming(payload: ReceiveNotificationPayload) {
    upsert({ ...payload.notification, isRead: payload.notification.isRead ?? false })
    if (Number.isFinite(payload.unreadCount)) setUnread(payload.unreadCount)
    else unread.value += payload.notification.isRead ? 0 : 1
    handleIncomingAlert(payload.notification.title, payload.notification.body, payload.notification.id)
  }

  function applyPushPayload(payload: Record<string, unknown>) {
    const id = String(payload.notificationId || payload.id || '')
    const title = String(payload.title || '')
    const body = String(payload.body || '')
    const unreadCount = Number(payload.unreadCount)
    if (id && title) {
      upsert({
        id,
        title,
        body,
        type: String(payload.type || ''),
        referenceId: payload.referenceId ? String(payload.referenceId) : null,
        isRead: Boolean(payload.isRead),
        createdAt: String(payload.createdAt || new Date().toISOString()),
      })
    }
    if (Number.isFinite(unreadCount)) setUnread(unreadCount)
    else void refresh()
    if (title) handleIncomingAlert(title, body, id || null)
  }

  function startPolling() {
    stopPolling()
    void refresh()
    timer = window.setInterval(() => {
      if (socketConnected.value) return
      void refresh()
      void loadItems()
    }, 30000)
  }

  function stopPolling() {
    if (timer) window.clearInterval(timer)
    timer = undefined
  }

  async function connect(token: string) {
    if (!token) return
    if (hub && activeToken === token && socketConnected.value) return
    await disconnectSocket()
    activeToken = token
    hub = createNotificationsHub(token, {
      onReceive: (payload) => applyIncoming(payload),
      onUnread: (count) => setUnread(count),
      onConnected: () => {
        socketConnected.value = true
        stopPolling()
        void refresh()
      },
      onDisconnected: () => {
        socketConnected.value = false
        if (!stopping) startPolling()
      },
    })
    try {
      await hub.start()
    } catch {
      socketConnected.value = false
      startPolling()
    }
  }

  async function disconnectSocket() {
    const current = hub
    hub = null
    activeToken = ''
    socketConnected.value = false
    if (!current) return
    try {
      await current.stop()
    } catch {
      /* ignore */
    }
  }

  async function start(token: string) {
    stopPolling()
    stopPushListen?.()
    stopPushListen = listenForPushMessages(applyPushPayload)
    await refresh()
    await connect(token)
    if (!socketConnected.value) startPolling()
  }

  async function stop() {
    stopping = true
    stopPolling()
    stopPushListen?.()
    stopPushListen = null
    await disconnectSocket()
    unread.value = 0
    items.value = []
    stopping = false
  }

  return {
    unread,
    items,
    socketConnected,
    refresh,
    loadItems,
    startPolling,
    stopPolling,
    start,
    stop,
    setUnread,
    upsert,
  }
})
