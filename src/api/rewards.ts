import { api, unwrap, unwrapMessage } from './client'
import type { MoneyItem } from './types'

export const rewardsApi = {
  list(params?: { employeeId?: string; month?: number; year?: number }) {
    return unwrap<MoneyItem[]>(api.get('/rewards', { params }))
  },
  get(id: string) {
    return unwrap<MoneyItem>(api.get(`/rewards/${id}`))
  },
  create(payload: { employeeId: string; amount: number; note?: string; date?: string }) {
    return unwrap<MoneyItem>(api.post('/rewards', payload))
  },
  update(id: string, payload: { employeeId: string; amount: number; note?: string; date: string }) {
    return unwrap<MoneyItem>(api.put(`/rewards/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/rewards/${id}`))
  },
}
