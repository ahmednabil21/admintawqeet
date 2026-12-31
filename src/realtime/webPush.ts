import { notificationsApi } from '@/api/notifications'
import { playNotificationSound } from '@/utils/notificationSound'

const ENDPOINT_KEY = 'web-push-endpoint'

export type WebPushState = {
  supported: boolean
  permission: NotificationPermission | 'unsupported'
  safariHomeScreenRequired: boolean
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function isStandaloneDisplay() {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || Boolean(nav.standalone)
}

export function safariHomeScreenRequired() {
  return isIosDevice() && !isStandaloneDisplay()
}

export function webPushSupported() {
  return typeof window !== 'undefined'
    && 'Notification' in window
    && 'serviceWorker' in navigator
    && 'PushManager' in window
}

export function currentWebPushState(): WebPushState {
  if (!webPushSupported()) {
    return {
      supported: false,
      permission: 'unsupported',
      safariHomeScreenRequired: safariHomeScreenRequired(),
    }
  }
  return {
    supported: true,
    permission: Notification.permission,
    safariHomeScreenRequired: safariHomeScreenRequired(),
  }
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)
  const output = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i)
  return output
}

function bufferToBase64(buffer: ArrayBuffer | null) {
  if (!buffer) return ''
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (const value of bytes) binary += String.fromCharCode(value)
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

export async function registerPushWorker() {
  if (!('serviceWorker' in navigator)) return null
  return navigator.serviceWorker.register('/sw.js')
}

export async function subscribeWebPush() {
  if (!webPushSupported() || Notification.permission !== 'granted') return false
  const registration = await registerPushWorker()
  if (!registration) return false
  await navigator.serviceWorker.ready
  const publicKey = await notificationsApi.webPushPublicKey()
  if (!publicKey) return false
  const existing = await registration.pushManager.getSubscription()
  const subscription = existing || await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey),
  })
  const json = subscription.toJSON()
  const endpoint = json.endpoint || subscription.endpoint
  const p256dh = json.keys?.p256dh || bufferToBase64(subscription.getKey('p256dh'))
  const auth = json.keys?.auth || bufferToBase64(subscription.getKey('auth'))
  if (!endpoint || !p256dh || !auth) return false
  await notificationsApi.webPushSubscribe({
    endpoint,
    p256dh,
    auth,
    userAgent: navigator.userAgent,
  })
  localStorage.setItem(ENDPOINT_KEY, endpoint)
  return true
}

export async function requestAndSubscribeWebPush() {
  if (!webPushSupported()) return currentWebPushState()
  if (safariHomeScreenRequired()) return currentWebPushState()
  const permission = await Notification.requestPermission()
  if (permission === 'granted') {
    try {
      await subscribeWebPush()
    } catch {
      /* keep permission even if the backend subscribe call fails */
    }
  }
  return currentWebPushState()
}

export async function unsubscribeWebPush() {
  const endpoint = localStorage.getItem(ENDPOINT_KEY) || ''
  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration()
      const subscription = await registration?.pushManager.getSubscription()
      const current = subscription?.endpoint || endpoint
      if (current) await notificationsApi.webPushUnsubscribe(current)
      await subscription?.unsubscribe()
    } else if (endpoint) {
      await notificationsApi.webPushUnsubscribe(endpoint)
    }
  } catch {
    /* logout should continue even if unsubscribe fails */
  }
  localStorage.removeItem(ENDPOINT_KEY)
}

const recentIds = new Set<string>()

export function rememberNotification(id?: string | null) {
  if (!id) return false
  if (recentIds.has(id)) return true
  recentIds.add(id)
  window.setTimeout(() => recentIds.delete(id), 15000)
  return false
}

export async function showBrowserNotification(title: string, body: string, id?: string | null) {
  if (!webPushSupported() || Notification.permission !== 'granted') return
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') return
  try {
    const registration = await navigator.serviceWorker.getRegistration()
    if (registration) {
      await registration.showNotification(title, {
        body,
        icon: '/favicon.svg',
        tag: id || undefined,
        data: { url: '/notifications' },
      })
      return
    }
  } catch {
    /* fall through to the page Notification API */
  }
  try {
    new Notification(title, { body, icon: '/favicon.svg', tag: id || undefined })
  } catch {
    /* Safari may require a service worker */
  }
}

export function handleIncomingAlert(title: string, body: string, id?: string | null) {
  if (rememberNotification(id)) return
  playNotificationSound()
  void showBrowserNotification(title, body, id)
}

export function listenForPushMessages(onPayload: (payload: Record<string, unknown>) => void) {
  if (!('serviceWorker' in navigator)) return () => undefined
  const handler = (event: MessageEvent) => {
    const data = event.data
    if (!data || data.type !== 'web-push') return
    const payload = (data.payload && typeof data.payload === 'object') ? data.payload as Record<string, unknown> : {}
    onPayload(payload)
  }
  navigator.serviceWorker.addEventListener('message', handler)
  return () => navigator.serviceWorker.removeEventListener('message', handler)
}
