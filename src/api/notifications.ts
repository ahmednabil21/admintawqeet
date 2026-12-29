import { api, unwrap, unwrapMessage } from './client'
import type { NotificationItem } from './types'

export const notificationsApi = {
  list() {
    return unwrap<NotificationItem[]>(api.get('/notifications'))
  },
  unreadCount() {
    return unwrap<{ count: number }>(api.get('/notifications/unread-count'))
  },
  get(id: string) {
    return unwrap<NotificationItem>(api.get(`/notifications/${id}`))
  },
  markRead(id: string) {
    return unwrapMessage(api.patch(`/notifications/${id}/read`))
  },
  markAllRead() {
    return unwrapMessage(api.patch('/notifications/read-all'))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/notifications/${id}`))
  },
  clear() {
    return unwrapMessage(api.delete('/notifications'))
  },
}
