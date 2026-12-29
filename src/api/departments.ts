import { api, unwrap, unwrapMessage } from './client'
import type { Department } from './types'

export const departmentsApi = {
  list() {
    return unwrap<Department[]>(api.get('/departments'))
  },
  get(id: string) {
    return unwrap<Department>(api.get(`/departments/${id}`))
  },
  create(payload: { name: string }) {
    return unwrap<Department>(api.post('/departments', payload))
  },
  update(id: string, payload: { name: string }) {
    return unwrap<Department>(api.put(`/departments/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/departments/${id}`))
  },
}
