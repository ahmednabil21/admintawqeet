import { api, unwrap, unwrapMessage } from './client'
import type { AttendanceRecord } from './types'

export const attendanceApi = {
  checkIn(payload: Record<string, unknown>) {
    return unwrap<AttendanceRecord>(api.post('/attendance/check-in', payload))
  },
  checkOut(payload: Record<string, unknown>) {
    return unwrap<AttendanceRecord>(api.post('/attendance/check-out', payload))
  },
  history(params?: { employeeId?: string; from?: string; to?: string }) {
    return unwrap<AttendanceRecord[]>(api.get('/attendance/history', { params }))
  },
  getById(id: string) {
    return unwrap<AttendanceRecord>(api.get(`/attendance/${id}`))
  },
  update(id: string, payload: { checkInAt?: string; checkOutAt?: string; status?: string }) {
    return unwrap<AttendanceRecord>(api.put(`/attendance/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/attendance/${id}`))
  },
  surpriseCheck(payload: { employeeId: string; latitude: number; longitude: number }) {
    return unwrap<AttendanceRecord>(api.post('/attendance/surprise-check', payload))
  },
}
