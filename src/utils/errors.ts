import type { ApiError } from '@/api/types'
import { t } from '@/composables/useI18n'
import type { MessageKey } from '@/i18n/messages'

const codes: MessageKey[] = [
  'err.INVALID_CREDENTIALS',
  'err.USER_INACTIVE',
  'err.COMPANY_PENDING',
  'err.COMPANY_REJECTED',
  'err.COMPANY_SUSPENDED',
  'err.COMPANY_INACTIVE',
  'err.SUBSCRIPTION_EXPIRED',
  'err.UNAUTHORIZED',
  'err.RATE_LIMITED',
  'err.DEVICE_NOT_FOUND',
  'err.DEVICE_ALREADY_REVOKED',
  'err.CLICKUP_NOT_CONFIGURED',
  'err.CLICKUP_NOT_LINKED',
  'err.CLICKUP_RATE_LIMITED',
  'err.CLICKUP_UNAUTHORIZED',
  'err.DEPARTMENT_NOT_FOUND',
  'err.DEPARTMENT_NAME_EXISTS',
  'err.DEPARTMENT_HAS_EMPLOYEES',
  'err.MANAGER_DEPARTMENT_REQUIRED',
]

export function messageOf(error: unknown): string {
  if (typeof error === 'object' && error && 'message' in error) {
    const api = error as ApiError
    const key = api.code ? (`err.${api.code}` as MessageKey) : null
    if (key && codes.includes(key)) return t(key)
    if (api.message) return api.message
  }
  return t('common.error')
}
