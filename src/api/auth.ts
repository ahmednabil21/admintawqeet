import { api, unwrap } from './client'
import type { AuthUser, CompanySubscription } from './types'

export const authApi = {
  login(phoneOrEmail: string, password: string) {
    return unwrap<AuthUser>(api.post('/auth/login', { phoneOrEmail, password }))
  },
  verifyOtp(phone: string, otp: string) {
    return unwrap<AuthUser>(api.post('/auth/verify-otp', { phone, otp }))
  },
  registerCompany(payload: {
    companyName: string
    ownerName: string
    ownerPhone: string
    ownerEmail: string
    password: string
  }) {
    return unwrap<CompanySubscription>(api.post('/auth/register-company', payload))
  },
}
