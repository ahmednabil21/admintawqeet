import { api, unwrap, unwrapMessage } from './client'
import type { FaceStatus } from './types'

function photosForm(files: File[]) {
  const form = new FormData()
  files.forEach((file) => form.append('photos', file))
  return form
}

export const facesApi = {
  myStatus() {
    return unwrap<FaceStatus>(api.get('/faces/me/status'))
  },
  enrollMe(files: File[]) {
    return unwrap<FaceStatus>(api.post('/faces/me/enroll', photosForm(files)))
  },
  employeeStatus(employeeId: string) {
    return unwrap<FaceStatus>(api.get(`/faces/employees/${employeeId}/status`))
  },
  enrollEmployee(employeeId: string, files: File[]) {
    return unwrap<FaceStatus>(api.post(`/faces/employees/${employeeId}/enroll`, photosForm(files)))
  },
  reenrollEmployee(employeeId: string, files: File[]) {
    return unwrap<FaceStatus>(api.put(`/faces/employees/${employeeId}/reenroll`, photosForm(files)))
  },
  deleteEmployee(employeeId: string) {
    return unwrapMessage(api.delete(`/faces/employees/${employeeId}`))
  },
}
