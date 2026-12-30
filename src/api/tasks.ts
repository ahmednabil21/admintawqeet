import { api, unwrap } from './client'
import type { TaskItem, TaskStatusOption, TaskSyncResult } from './types'

export const tasksApi = {
  list(params?: { employeeId?: string; status?: string; priority?: string; search?: string }) {
    return unwrap<TaskItem[]>(api.get('/tasks', { params }))
  },
  my() {
    return unwrap<TaskItem[]>(api.get('/tasks/mine'))
  },
  statuses() {
    return unwrap<TaskStatusOption[]>(api.get('/tasks/statuses'))
  },
  create(payload: { employeeId: string; title: string; description?: string; priority: string; dueDate?: string }) {
    return unwrap<TaskItem>(api.post('/tasks', {
      ...payload,
      assignedTo: payload.employeeId,
    }))
  },
  updateStatus(id: string, status: string) {
    return unwrap<TaskItem>(api.patch(`/tasks/${id}/status`, { status }))
  },
  sync() {
    return unwrap<TaskSyncResult>(api.post('/tasks/sync'))
  },
}
