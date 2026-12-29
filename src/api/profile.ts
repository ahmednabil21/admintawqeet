import { api, unwrap, unwrapMessage } from './client'
import type { Profile } from './types'

export const profileApi = {
  get() {
    return unwrap<Profile>(api.get('/profile'))
  },
  update(payload: Record<string, unknown>) {
    return unwrap<Profile>(api.put('/profile', payload))
  },
  updateFcmToken(fcmToken: string) {
    return unwrapMessage(api.put('/profile/fcm-token', { fcmToken }))
  },
}
