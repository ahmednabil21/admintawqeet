import { api, unwrap, unwrapMessage } from './client'
import type { Device, DeviceEvent } from './types'

export const devicesApi = {
  register(payload: Record<string, unknown>) {
    return unwrap<Device>(api.post('/device/register', payload))
  },
  reRegister(payload: Record<string, unknown>) {
    return unwrap<Device>(api.post('/device/re-register', payload))
  },
  webAuthnRegisterOptions() {
    return unwrap<Record<string, unknown>>(api.post('/device/webauthn/register/options'))
  },
  webAuthnRegister(payload: Record<string, unknown>) {
    return unwrap<Device>(api.post('/device/webauthn/register', payload))
  },
  webAuthnReRegister(payload: Record<string, unknown>) {
    return unwrap<Device>(api.post('/device/webauthn/re-register', payload))
  },
  me() {
    return unwrap<Device[]>(api.get('/device/me'))
  },
  byEmployee(employeeId: string) {
    return unwrap<Device[]>(api.get(`/device/employee/${employeeId}`))
  },
  events(employeeId?: string) {
    return unwrap<DeviceEvent[]>(api.get('/device/events', { params: { employeeId } }))
  },
  revoke(id: string, reason?: string) {
    return unwrapMessage(api.post(`/device/${id}/revoke`, { reason }))
  },
  disable(id: string, reason?: string) {
    return unwrapMessage(api.post(`/device/${id}/disable`, { reason }))
  },
  challenge(deviceRegistrationId: string, attendanceType: string) {
    return unwrap<Record<string, unknown>>(api.post('/device/challenge', { deviceRegistrationId, attendanceType }))
  },
  verify(payload: Record<string, unknown>) {
    return unwrap<Record<string, unknown>>(api.post('/device/verify', payload))
  },
}
