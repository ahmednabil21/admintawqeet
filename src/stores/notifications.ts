import { defineStore } from 'pinia'
import { ref } from 'vue'
import { notificationsApi } from '@/api/notifications'

export const useNotificationsStore = defineStore('notifications', () => {
  const unread = ref(0)
  let timer: number | undefined

  async function refresh() {
    try {
      const result = await notificationsApi.unreadCount()
      unread.value = result.count
    } catch {
      unread.value = 0
    }
  }

  function startPolling() {
    stopPolling()
    void refresh()
    timer = window.setInterval(() => {
      void refresh()
    }, 30000)
  }

  function stopPolling() {
    if (timer) window.clearInterval(timer)
    timer = undefined
  }

  return { unread, refresh, startPolling, stopPolling }
})
