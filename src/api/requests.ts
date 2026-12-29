import { api, unwrap, unwrapMessage } from './client'
import type { EmployeeRequest } from './types'

export const requestsApi = {
  list() {
    return unwrap<EmployeeRequest[]>(api.get('/requests'))
  },
  my() {
    return unwrap<EmployeeRequest[]>(api.get('/requests/my'))
  },
  get(id: string) {
    return unwrap<EmployeeRequest>(api.get(`/requests/${id}`))
  },
  create(payload: { title: string; description?: string; requestDate: string }) {
    return unwrap<EmployeeRequest>(api.post('/requests', payload))
  },
  update(id: string, payload: { title: string; description?: string; requestDate: string }) {
    return unwrap<EmployeeRequest>(api.put(`/requests/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/requests/${id}`))
  },
  review(id: string, payload: { status: string; reply?: string }) {
    return unwrap<EmployeeRequest>(api.patch(`/requests/${id}/review`, payload))
  },
}
