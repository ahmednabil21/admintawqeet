import { api, unwrap } from './client'
import type { AdvanceBalance, AdvanceRequest } from './types'

export const advancesApi = {
  list(params?: { employeeId?: string; teamOnly?: boolean }) {
    return unwrap<AdvanceRequest[]>(api.get('/advances', { params }))
  },
  mine() {
    return unwrap<AdvanceRequest[]>(api.get('/advances/my'))
  },
  balance() {
    return unwrap<AdvanceBalance>(api.get('/advances/balance'))
  },
  get(id: string) {
    return unwrap<AdvanceRequest>(api.get(`/advances/${id}`))
  },
  create(payload: { title: string; purpose: string; amount: number; notes?: string }) {
    return unwrap<AdvanceRequest>(api.post('/advances', payload))
  },
  review(id: string, status: string, reviewNote?: string) {
    return unwrap<AdvanceRequest>(api.patch(`/advances/${id}/review`, { status, reviewNote }))
  },
}
