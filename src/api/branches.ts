import { api, unwrap, unwrapMessage } from './client'
import type { Branch } from './types'

export interface BranchPayload {
  name: string
  latitude: number
  longitude: number
  radiusMeters: number
}

export const branchesApi = {
  list() {
    return unwrap<Branch[]>(api.get('/branches'))
  },
  get(id: string) {
    return unwrap<Branch>(api.get(`/branches/${id}`))
  },
  create(payload: BranchPayload) {
    return unwrap<Branch>(api.post('/branches', payload))
  },
  update(id: string, payload: BranchPayload) {
    return unwrap<Branch>(api.put(`/branches/${id}`, payload))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/branches/${id}`))
  },
}
