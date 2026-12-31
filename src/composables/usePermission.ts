import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

export { PERM, ROLE_DEFAULT_CODES, roleDefaultCodes } from '@/composables/permissionCodes'
export type { PermissionCode } from '@/composables/permissionCodes'

export function usePermission() {
  const auth = useAuthStore()

  const permissions = computed(() => auth.permissions)

  function has(code: string) {
    return auth.hasPermission(code)
  }

  function hasAny(codes: string[]) {
    return auth.hasAnyPermission(codes)
  }

  function hasAll(codes: string[]) {
    return codes.every((code) => auth.hasPermission(code))
  }

  return { permissions, has, hasAny, hasAll }
}
