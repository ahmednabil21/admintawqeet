import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi } from '@/api/auth'
import type { AuthUser } from '@/api/types'

function readUser(): AuthUser | null {
  const raw = localStorage.getItem('user')
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref<AuthUser | null>(readUser())

  const isAuthenticated = computed(() => Boolean(token.value))
  const role = computed(() => user.value?.role || '')
  const isAdmin = computed(() => role.value === 'Admin')
  const isManager = computed(() => role.value === 'Manager')
  const isCompanyStaff = computed(() => role.value === 'Admin' || role.value === 'Manager')
  const isSuperAdmin = computed(() => role.value === 'SuperAdmin')

  function persist(next: AuthUser) {
    token.value = next.token
    user.value = next
    localStorage.setItem('token', next.token)
    localStorage.setItem('user', JSON.stringify(next))
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  async function login(phoneOrEmail: string, password: string) {
    const result = await authApi.login(phoneOrEmail, password)
    persist(result)
    return result
  }

  async function verifyOtp(phone: string, otp: string) {
    const result = await authApi.verifyOtp(phone, otp)
    persist(result)
    return result
  }

  function homePath() {
    if (role.value === 'SuperAdmin') return '/super-admin/companies'
    return '/dashboard'
  }

  return {
    token,
    user,
    isAuthenticated,
    role,
    isAdmin,
    isManager,
    isCompanyStaff,
    isSuperAdmin,
    login,
    verifyOtp,
    logout,
    persist,
    homePath,
  }
})
