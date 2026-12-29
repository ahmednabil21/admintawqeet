import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ToastItem {
  id: number
  message: string
  kind: 'ok' | 'error'
}

export const useToastStore = defineStore('toast', () => {
  const items = ref<ToastItem[]>([])
  let seq = 1

  function push(message: string, kind: 'ok' | 'error' = 'ok') {
    const id = seq++
    items.value.push({ id, message, kind })
    window.setTimeout(() => {
      items.value = items.value.filter((item) => item.id !== id)
    }, 3500)
  }

  return { items, push, ok: (message: string) => push(message, 'ok'), error: (message: string) => push(message, 'error') }
})
