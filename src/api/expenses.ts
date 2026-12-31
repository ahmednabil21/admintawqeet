import { api, unwrap } from './client'
import type { ExpenseBalances, WorkExpense } from './types'
import { toFormData } from '@/utils/form'

export interface ExpensePayload {
  name: string
  type: string
  quantity: number
  amount: number
  notes?: string
  source: 'ManagerAdvance' | 'PersonalWallet'
  invoice: File
}

export const expensesApi = {
  list(employeeId?: string) {
    return unwrap<WorkExpense[]>(api.get('/expenses', { params: { employeeId } }))
  },
  mine() {
    return unwrap<WorkExpense[]>(api.get('/expenses/my'))
  },
  balances() {
    return unwrap<ExpenseBalances>(api.get('/expenses/balances'))
  },
  get(id: string) {
    return unwrap<WorkExpense>(api.get(`/expenses/${id}`))
  },
  create(payload: ExpensePayload) {
    const { invoice, ...fields } = payload
    return unwrap<WorkExpense>(api.post('/expenses', toFormData(fields as Record<string, unknown>, 'invoice', invoice)))
  },
}
