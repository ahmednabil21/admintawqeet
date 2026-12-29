import { api, unwrap } from './client'
import type { CompanySubscription } from './types'

export const saasApi = {
  registerCompany(payload: {
    companyName: string
    ownerName: string
    ownerPhone: string
    ownerEmail: string
    password: string
  }) {
    return unwrap<CompanySubscription>(api.post('/saas/register-company', payload))
  },
}
