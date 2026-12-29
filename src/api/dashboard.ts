import { api, unwrap } from './client'
import type { DashboardSummary } from './types'

export const dashboardApi = {
  summary() {
    return unwrap<DashboardSummary>(api.get('/dashboard/summary'))
  },
}
