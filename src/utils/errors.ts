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
  'err.BRANCH_REQUIRED',
  'err.BRANCH_NOT_FOUND',
  'err.BRANCH_HAS_EMPLOYEES',
  'err.SHIFT_BRANCH_MISMATCH',
  'err.NO_BRANCH',
  'err.OUT_OF_GEOFENCE',
  'err.SHIFT_DAYS_REQUIRED',
  'err.SHIFT_DAY_TIMES_REQUIRED',
  'err.INVALID_SHIFT_TIME',
  'err.INVALID_WEEKDAY',
  'err.SHIFT_NOT_FOUND',
  'err.SHIFT_NAME_EXISTS',
  'err.SHIFT_HAS_EMPLOYEES',
  'err.CUSTODY_NOT_FOUND',
  'err.CUSTODY_NAME_REQUIRED',
  'err.CUSTODY_PURPOSE_REQUIRED',
  'err.CUSTODY_QUANTITY_INVALID',
  'err.CUSTODY_COLOR_REQUIRED',
  'err.CUSTODY_RECEIVED_AT_REQUIRED',
  'err.INVALID_CUSTODY_CONDITION',
  'err.INVALID_PHOTO',
  'err.INVALID_PHOTO_TYPE',
  'err.EMPLOYEE_REQUIRED',
  'err.EMPLOYEE_NOT_FOUND',
  'err.ADVANCE_TITLE_REQUIRED',
  'err.ADVANCE_PURPOSE_REQUIRED',
  'err.ADVANCE_NOT_FOUND',
  'err.INSUFFICIENT_ADVANCE_BALANCE',
  'err.INSUFFICIENT_PERSONAL_BALANCE',
  'err.EXPENSE_NAME_REQUIRED',
  'err.EXPENSE_TYPE_REQUIRED',
  'err.EXPENSE_QUANTITY_INVALID',
  'err.EXPENSE_INVOICE_REQUIRED',
  'err.INVALID_EXPENSE_SOURCE',
  'err.EXPENSE_NOT_FOUND',
  'err.CANNOT_REVIEW_OWN',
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
