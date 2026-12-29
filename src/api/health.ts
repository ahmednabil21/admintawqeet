import axios from 'axios'
import { API_ORIGIN } from './client'

export const healthApi = {
  check() {
    return axios.get<{ status: string; service: string }>(`${API_ORIGIN}/health`)
  },
}
