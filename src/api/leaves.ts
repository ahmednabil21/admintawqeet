import { api, unwrap } from './client'
import type { LeaveItem } from './types'

export const leavesApi = {
  list() {
    return unwrap<LeaveItem[]>(api.get('/leaves'))
  },
  create(payload: { type: string; startDate: string; endDate: string; hoursCount?: number; reason?: string }) {
    return unwrap<LeaveItem>(api.post('/leaves', payload))
  },
  updateStatus(id: string, status: string) {
    return unwrap<LeaveItem>(api.patch(`/leaves/${id}/status`, { status }))
  },
}
