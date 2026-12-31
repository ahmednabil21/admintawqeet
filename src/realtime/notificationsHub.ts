import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr'
import { API_ORIGIN } from '@/api/client'
import type { NotificationItem, ReceiveNotificationPayload } from '@/api/types'

export type NotificationsHubHandlers = {
  onReceive?: (payload: ReceiveNotificationPayload) => void
  onUnread?: (count: number) => void
  onConnected?: () => void
  onDisconnected?: () => void
}

function readCount(payload: unknown): number | null {
  if (typeof payload === 'number' && Number.isFinite(payload)) return payload
  if (payload && typeof payload === 'object' && 'count' in payload) {
    const count = Number((payload as { count: unknown }).count)
    return Number.isFinite(count) ? count : null
  }
  return null
}

function asNotification(value: unknown): NotificationItem | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Partial<NotificationItem>
  if (!item.id || !item.title) return null
  return {
    id: String(item.id),
    title: String(item.title),
    body: String(item.body || ''),
    type: String(item.type || ''),
    referenceId: item.referenceId ?? null,
    isRead: Boolean(item.isRead),
    createdAt: String(item.createdAt || new Date().toISOString()),
  }
}

export function createNotificationsHub(token: string, handlers: NotificationsHubHandlers = {}) {
  const connection: HubConnection = new HubConnectionBuilder()
    .withUrl(`${API_ORIGIN}/hubs/notifications?access_token=${encodeURIComponent(token)}`)
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build()

  connection.on('ReceiveNotification', (payload: ReceiveNotificationPayload | NotificationItem) => {
    const wrapped = payload && typeof payload === 'object' && 'notification' in payload
      ? payload as ReceiveNotificationPayload
      : { notification: payload as NotificationItem, unreadCount: Number.NaN }
    const notification = asNotification(wrapped.notification)
    if (!notification) return
    const unreadCount = Number.isFinite(wrapped.unreadCount) ? wrapped.unreadCount : Number.NaN
    handlers.onReceive?.({ notification, unreadCount })
  })

  connection.on('UnreadCountUpdated', (payload: unknown) => {
    const count = readCount(payload)
    if (count == null) return
    handlers.onUnread?.(count)
  })

  connection.onreconnected(() => {
    handlers.onConnected?.()
  })
  connection.onreconnecting(() => {
    handlers.onDisconnected?.()
  })
  connection.onclose(() => {
    handlers.onDisconnected?.()
  })

  return {
    connection,
    isConnected() {
      return connection.state === HubConnectionState.Connected
    },
    async start() {
      if (connection.state === HubConnectionState.Connected) return
      await connection.start()
      handlers.onConnected?.()
    },
    async stop() {
      if (connection.state === HubConnectionState.Disconnected) return
      await connection.stop()
    },
  }
}
