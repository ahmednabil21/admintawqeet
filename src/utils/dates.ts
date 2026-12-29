import { locale } from '@/composables/useI18n'

function dateLocale() {
  return locale.value === 'ar' ? 'ar-IQ' : 'en-US'
}

export function parseApiDate(value?: string | null): Date | null {
  const text = value?.trim() ?? ''
  if (!text || text === 'null') return null
  const parsed = new Date(text)
  if (Number.isNaN(parsed.getTime())) {
    const utcGuess = new Date(`${text}Z`)
    return Number.isNaN(utcGuess.getTime()) ? null : utcGuess
  }
  const hasZone = /Z$|[+-]\d{2}:\d{2}$|[+-]\d{4}$/.test(text)
  if (hasZone || text.length <= 10) return parsed
  return new Date(`${text}Z`)
}

export function formatDateTime(value?: string | null): string {
  const date = parseApiDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat(dateLocale(), {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function formatTime(value?: string | null): string {
  const date = parseApiDate(value)
  if (!date) return '—'
  return new Intl.DateTimeFormat(dateLocale(), { timeStyle: 'short' }).format(date)
}

export function formatDate(value?: string | null): string {
  if (!value) return '—'
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    return new Intl.DateTimeFormat(dateLocale(), { dateStyle: 'medium' }).format(
      new Date(year, month - 1, day),
    )
  }
  const date = parseApiDate(value)
  if (!date) return value
  return new Intl.DateTimeFormat(dateLocale(), { dateStyle: 'medium' }).format(date)
}

export function todayIso(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function toTimeInput(value?: string | null): string {
  if (!value) return '09:00'
  return value.slice(0, 5)
}

export function toApiTime(value: string): string {
  return value.length === 5 ? `${value}:00` : value
}

export function toLocalInput(value?: string | null): string {
  const date = parseApiDate(value)
  if (!date) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function localInputToUtcIso(value: string): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString()
}

export function formatClock(value?: string | null): string {
  const date = parseApiDate(value) ?? new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  if (locale.value === 'ar') {
    return `${pad(date.getHours())}س ${pad(date.getMinutes())}د ${pad(date.getSeconds())}ث`
  }
  return `${pad(date.getHours())}h ${pad(date.getMinutes())}m ${pad(date.getSeconds())}s`
}
