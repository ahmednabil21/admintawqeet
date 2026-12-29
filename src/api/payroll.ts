import { api, unwrap } from './client'
import type { PayrollItem, Payslip } from './types'

export const payrollApi = {
  list(params?: { month?: number; year?: number }) {
    return unwrap<PayrollItem[]>(api.get('/payroll', { params }))
  },
  payslip(id: string) {
    return unwrap<Payslip>(api.get(`/payroll/${id}/payslip`))
  },
  calculate(month: number, year: number, day: number) {
    return unwrap<PayrollItem[]>(api.post('/payroll/calculate', { day, month, year }))
  },
  createAdjustment(payload: {
    employeeId: string
    type: string
    amount: number
    monthlyInstallment?: number
    note?: string
    date?: string
  }) {
    return unwrap<Record<string, unknown>>(api.post('/payroll/adjustments', payload))
  },
  pay(id: string) {
    return unwrap<PayrollItem>(api.post(`/payroll/${id}/pay`))
  },
  payMonth(month: number, year: number) {
    return unwrap<PayrollItem[]>(api.post('/payroll/pay', { month, year }))
  },
}
