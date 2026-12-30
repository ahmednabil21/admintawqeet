import { API_ORIGIN } from '@/api/client'

export function toFormData(fields: Record<string, unknown>, fileField?: string, file?: File | null): FormData {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined || item === null || item === '') continue
        form.append(key, String(item))
      }
      continue
    }
    form.append(key, String(value))
  }
  if (fileField && file) form.append(fileField, file)
  return form
}

export function mediaUrl(path?: string | null): string {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return `${API_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}
