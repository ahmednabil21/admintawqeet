import { computed, ref } from 'vue'
import { dictionaries, type MessageKey } from '@/i18n/messages'

export type UiLocale = 'en' | 'ar'

const STORAGE_KEY = 'ui-locale'

function readStoredLocale(): UiLocale {
  if (typeof document === 'undefined') return 'en'
  const fromHtml = document.documentElement.lang
  if (fromHtml === 'ar' || fromHtml === 'en') return fromHtml
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'ar' || stored === 'en') return stored
  } catch {
    /* ignore */
  }
  return 'en'
}

export const locale = ref<UiLocale>(readStoredLocale())

export function applyUiLocale(next: UiLocale) {
  locale.value = next
  if (typeof document === 'undefined') return
  document.documentElement.lang = next
  document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.dataset.locale = next
  document.title = dictionaries[next]['app.title']
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
}

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  const dict = dictionaries[locale.value]
  let text = dict[key] ?? dictionaries.en[key] ?? key
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value))
    }
  }
  return text
}

export function useI18n() {
  function setLocale(next: UiLocale) {
    applyUiLocale(next)
  }

  function toggleLocale() {
    applyUiLocale(locale.value === 'ar' ? 'en' : 'ar')
  }

  return {
    locale,
    isRtl: computed(() => locale.value === 'ar'),
    dateLocale: computed(() => (locale.value === 'ar' ? 'ar' : 'en-US')),
    t,
    setLocale,
    toggleLocale,
  }
}
