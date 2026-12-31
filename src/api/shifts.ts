import { api, unwrap, unwrapMessage } from './client'
import type { Shift, ShiftDaySchedule } from './types'

export interface ShiftPayload {
  branchId: string
  name: string
  startTime: string
  endTime: string
  graceMinutes: number
  overtimeRate: number
  days: number[]
  applySameTimeToAllDays: boolean
  defaultStartTime: string
  defaultEndTime: string
  daySchedules: ShiftDaySchedule[]
}

export const shiftsApi = {
  list(branchId?: string) {
    return unwrap<Shift[]>(api.get('/shifts', { params: { branchId } }))
  },
  get(id: string) {
    return unwrap<Shift>(api.get(`/shifts/${id}`))
  },
  create(payload: ShiftPayload) {
    return unwrap<Shift>(api.post('/shifts', payload))
  },
  update(id: string, payload: ShiftPayload) {
    return unwrap<Shift>(api.put(`/shifts/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/shifts/${id}`))
  },
}
