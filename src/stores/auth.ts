import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi } from '@/api/auth'
import { permissionsApi } from '@/api/permissions'
import { profileApi } from '@/api/profile'
import type { AuthUser } from '@/api/types'
import { roleDefaultCodes } from '@/composables/permissionCodes'

function normalizeCodes(codes?: string[] | null): string[] {
  return [...new Set((codes || []).map((code) => code.trim().toLowerCase()).filter(Boolean))]
}

function hasExplicitPermissions(user: AuthUser | null): boolean {
  return Array.isArray(user?.permissions)
}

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
  const permissionsReady = ref(true)
  let ensurePromise: Promise<void> | null = null

  const isAuthenticated = computed(() => Boolean(token.value))
  const role = computed(() => user.value?.role || '')
  const isAdmin = computed(() => role.value === 'Admin')
  const isManager = computed(() => role.value === 'Manager')
  const isCompanyStaff = computed(() => role.value === 'Admin' || role.value === 'Manager')
  const isSuperAdmin = computed(() => role.value === 'SuperAdmin')
  const permissions = computed(() => {
    const defaults = normalizeCodes(roleDefaultCodes(role.value))
    if (!hasExplicitPermissions(user.value)) return defaults
    const explicit = normalizeCodes(user.value?.permissions)
    const missingNew = !explicit.some((code) => code.startsWith('custody.'))
      || !explicit.some((code) => code.startsWith('advances.'))
      || !explicit.some((code) => code.startsWith('expenses.'))
    if (missingNew) {
      const extras = defaults.filter((code) =>
        (code.startsWith('custody.') && !explicit.some((item) => item.startsWith('custody.')))
        || (code.startsWith('advances.') && !explicit.some((item) => item.startsWith('advances.')))
        || (code.startsWith('expenses.') && !explicit.some((item) => item.startsWith('expenses.'))),
      )
      return [...new Set([...explicit, ...extras])]
    }
    return explicit
  })

  function persist(next: AuthUser) {
    token.value = next.token
    user.value = next
    permissionsReady.value = true
    localStorage.setItem('token', next.token)
    localStorage.setItem('user', JSON.stringify(next))
  }

  function setPermissions(codes: string[]) {
    if (!user.value) return
    persist({ ...user.value, token: token.value, permissions: normalizeCodes(codes) })
  }

  function clearExplicitPermissions() {
    if (!user.value) return
    const next = { ...user.value, token: token.value }
    delete next.permissions
    persist(next)
  }

  function hasPermission(code: string) {
    if (isSuperAdmin.value) return false
    return permissions.value.includes(code.trim().toLowerCase())
  }

  function hasAnyPermission(codes: string[]) {
    if (!codes.length) return true
    return codes.some((code) => hasPermission(code))
  }

  function logout() {
    token.value = ''
    user.value = null
    permissionsReady.value = false
    ensurePromise = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  async function ensurePermissions() {
    if (!isAuthenticated.value || isSuperAdmin.value) return
    if (hasExplicitPermissions(user.value) && (user.value?.permissions?.length || 0) > 0) {
      permissionsReady.value = true
      return
    }
    if (ensurePromise) return ensurePromise
    ensurePromise = (async () => {
      try {
        const codes = await permissionsApi.me()
        setPermissions(codes)
        return
      } catch {
        /* الباكند الحالي قد لا يدعم صلاحيات بعد */
      }
      try {
        const profile = await profileApi.get()
        if (Array.isArray(profile.permissions)) {
          setPermissions(profile.permissions)
          return
        }
      } catch {
        /* الإبقاء على صلاحيات الدور */
      }
      clearExplicitPermissions()
    })().finally(() => {
      ensurePromise = null
    })
    return ensurePromise
  }

  async function login(phoneOrEmail: string, password: string) {
    const result = await authApi.login(phoneOrEmail, password)
    persist(result)
    if (!Array.isArray(result.permissions)) await ensurePermissions()
    return user.value || result
  }

  async function verifyOtp(phone: string, otp: string) {
    const result = await authApi.verifyOtp(phone, otp)
    persist(result)
    if (!Array.isArray(result.permissions)) await ensurePermissions()
    return user.value || result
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
    permissions,
    permissionsReady,
    login,
    verifyOtp,
    logout,
    persist,
    homePath,
    hasPermission,
    hasAnyPermission,
    ensurePermissions,
    setPermissions,
  }
})
