import { api, unwrap, unwrapMessage } from './client'
import type { PermissionDto, UserPermissionsDto } from './types'

export type CreatePermissionPayload = {
  code: string
  nameAr: string
  nameEn: string
  group: string
  description?: string
}

export type UpdatePermissionPayload = {
  code?: string
  nameAr: string
  nameEn: string
  group: string
  description?: string
}

export type AssignPermissionsPayload = {
  permissionIds?: string[]
  permissionCodes?: string[]
}

function asCodes(data: UserPermissionsDto | string[] | null | undefined): string[] {
  if (!data) return []
  if (Array.isArray(data)) return data.filter((item): item is string => typeof item === 'string')
  return data.permissions || []
}

export const permissionsApi = {
  list() {
    return unwrap<PermissionDto[]>(api.get('/permissions'))
  },
  async me() {
    const data = await unwrap<UserPermissionsDto | string[]>(api.get('/permissions/me'))
    return asCodes(data)
  },
  async meDetails() {
    const data = await unwrap<UserPermissionsDto | string[]>(api.get('/permissions/me'))
    if (Array.isArray(data)) {
      return {
        userId: '',
        permissions: data,
        permissionIds: [],
        items: [],
        usesRoleDefaults: false,
      } satisfies UserPermissionsDto
    }
    return data
  },
  get(id: string) {
    return unwrap<PermissionDto>(api.get(`/permissions/${id}`))
  },
  create(payload: CreatePermissionPayload) {
    return unwrap<PermissionDto>(api.post('/permissions', payload))
  },
  update(id: string, payload: UpdatePermissionPayload) {
    return unwrap<PermissionDto>(api.put(`/permissions/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/permissions/${id}`))
  },
  user(id: string) {
    return unwrap<UserPermissionsDto>(api.get(`/users/${id}/permissions`))
  },
  assign(id: string, payload: AssignPermissionsPayload) {
    return unwrap<UserPermissionsDto>(api.put(`/users/${id}/permissions`, payload))
  },
}
