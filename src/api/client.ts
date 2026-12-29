import axios, { AxiosError } from 'axios'
import { t } from '@/composables/useI18n'
import type { ApiError, ApiResponse } from './types'

const DEFAULT_API_BASE_URL = 'https://tawqeetapi.solidcode-iq.com/api'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, '')
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const payload = error.response?.data
    const apiError: ApiError = {
      code: payload?.errorCode ?? null,
      message: payload?.message || error.message || t('common.error'),
      status: error.response?.status,
    }

    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }

    if (apiError.code === 'SUBSCRIPTION_EXPIRED' && window.location.pathname !== '/subscription-expired') {
      window.location.href = '/subscription-expired'
    }

    return Promise.reject(apiError)
  },
)

export async function unwrap<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const { data } = await promise
  if (!data.success) {
    const apiError: ApiError = {
      code: data.errorCode,
      message: data.message || t('common.requestFailed'),
    }
    throw apiError
  }
  return data.data as T
}

export async function unwrapMessage(promise: Promise<{ data: ApiResponse<unknown> }>): Promise<string> {
  const { data } = await promise
  if (!data.success) {
    const apiError: ApiError = {
      code: data.errorCode,
      message: data.message || t('common.requestFailed'),
    }
    throw apiError
  }
  return data.message || t('common.done')
}
