import { api, unwrap, unwrapMessage } from './client'
import type { Employee, EmployeeFormPayload } from './types'
import { toFormData } from '@/utils/form'

function employeeForm(payload: EmployeeFormPayload) {
  const { photo, nationalIdOrPassport, residenceId, employmentContract, otherAttachments, branchIds, permissionIds, permissionCodes, ...fields } = payload
  const assigned = [...new Set([payload.branchId, ...(branchIds || [])].filter(Boolean))]
  const form = toFormData({
    ...fields,
    branchIds: assigned,
    ...(permissionIds ? { permissionIds } : {}),
    ...(permissionCodes ? { permissionCodes } : {}),
  } as Record<string, unknown>, 'photo', photo)
  if (nationalIdOrPassport) form.append('nationalIdOrPassport', nationalIdOrPassport)
  if (residenceId) form.append('residenceId', residenceId)
  if (employmentContract) form.append('employmentContract', employmentContract)
  for (const file of otherAttachments || []) form.append('otherAttachments', file)
  return form
}

export const employeesApi = {
  list(params?: { search?: string; branchId?: string }) {
    return unwrap<Employee[]>(api.get('/employees', { params }))
  },
  me() {
    return unwrap<Employee>(api.get('/employees/me'))
  },
  updateMeJson(payload: Record<string, unknown>) {
    return unwrap<Employee>(api.put('/employees/me', payload))
  },
  updateMeForm(payload: Record<string, unknown>, photo?: File | null) {
    return unwrap<Employee>(api.put('/employees/me', toFormData(payload, 'photo', photo)))
  },
  get(id: string) {
    return unwrap<Employee>(api.get(`/employees/${id}`))
  },
  create(payload: EmployeeFormPayload) {
    return unwrap<Employee>(api.post('/employees', employeeForm(payload)))
  },
  update(id: string, payload: EmployeeFormPayload) {
    return unwrap<Employee>(api.put(`/employees/${id}`, employeeForm(payload)))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/employees/${id}`))
  },
  linkClickUp(id: string, clickUpUserId?: string | null) {
    return unwrap<Employee>(api.patch(`/employees/${id}/clickup`, { clickUpUserId: clickUpUserId || '' }))
  },
  linkClickUpByEmail() {
    return unwrap<number>(api.post('/employees/clickup/link-by-email'))
  },
  removeAttachment(id: string, attachmentId: string) {
    return unwrapMessage(api.delete(`/employees/${id}/attachments/${attachmentId}`))
  },
}
