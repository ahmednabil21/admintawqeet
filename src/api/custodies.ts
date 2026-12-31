import { api, unwrap, unwrapMessage } from './client'
import type { CustodyCondition, OfficeCustody } from './types'
import { toFormData } from '@/utils/form'

export interface CustodyPayload {
  employeeId: string
  name: string
  purpose: string
  quantity: number
  color: string
  receivedAt: string
  condition: CustodyCondition
  photo?: File | null
}

function custodyForm(payload: CustodyPayload) {
  const { photo, ...fields } = payload
  return toFormData(fields as Record<string, unknown>, 'photo', photo)
}

export const custodiesApi = {
  list(employeeId?: string) {
    return unwrap<OfficeCustody[]>(api.get('/custodies', { params: { employeeId } }))
  },
  mine() {
    return unwrap<OfficeCustody[]>(api.get('/custodies/my'))
  },
  get(id: string) {
    return unwrap<OfficeCustody>(api.get(`/custodies/${id}`))
  },
  create(payload: CustodyPayload) {
    return unwrap<OfficeCustody>(api.post('/custodies', custodyForm(payload)))
  },
  update(id: string, payload: CustodyPayload) {
    return unwrap<OfficeCustody>(api.put(`/custodies/${id}`, custodyForm(payload)))
  },
  remove(id: string) {
    return unwrapMessage(api.delete(`/custodies/${id}`))
  },
}
