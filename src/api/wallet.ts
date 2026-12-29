import { api, unwrap } from './client'
import type { EmployeeWallet } from './types'

export const walletApi = {
  byEmployee(employeeId: string) {
    return unwrap<EmployeeWallet>(api.get(`/wallet/employees/${employeeId}`))
  },
}
