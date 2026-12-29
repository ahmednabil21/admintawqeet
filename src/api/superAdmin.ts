import { api, unwrap, unwrapMessage } from './client'
import type { CompanySubscription } from './types'

export const superAdminApi = {
  companies(status?: string) {
    return unwrap<CompanySubscription[]>(api.get('/super-admin/companies', { params: { status } }))
  },
  approve(id: string, payload: { startDate: string; endDate: string; planName: string; price: number; notes?: string }) {
    return unwrap<CompanySubscription>(api.post(`/super-admin/companies/${id}/approve`, payload))
  },
  reject(id: string, rejectionReason: string) {
    return unwrap<CompanySubscription>(api.post(`/super-admin/companies/${id}/reject`, { rejectionReason }))
  },
  suspend(id: string) {
    return unwrapMessage(api.post(`/super-admin/companies/${id}/suspend`))
  },
  renew(payload: {
    companyId: string
    startDate: string
    endDate: string
    planName: string
    price: number
    notes?: string
  }) {
    return unwrap<CompanySubscription>(api.post('/super-admin/subscriptions/renew', payload))
  },
}
