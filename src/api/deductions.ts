import { api, unwrap, unwrapMessage } from './client'
import type { MoneyItem } from './types'

export const deductionsApi = {
  list(params?: { employeeId?: string; month?: number; year?: number }) {
    return unwrap<MoneyItem[]>(api.get('/deductions', { params }))
  },
  get(id: string) {
    return unwrap<MoneyItem>(api.get(`/deductions/${id}`))
  },
  create(payload: { employeeId: string; amount: number; note?: string; date?: string }) {
    return unwrap<MoneyItem>(api.post('/deductions', payload))
  },
  update(id: string, payload: { employeeId: string; amount: number; note?: string; date: string }) {
    return unwrap<MoneyItem>(api.put(`/deductions/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/deductions/${id}`))
  },
}
