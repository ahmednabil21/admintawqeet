import { api, unwrap } from './client'
import type { Country } from './types'

export const lookupsApi = {
  countries() {
    return unwrap<Country[]>(api.get('/lookups/countries'))
  },
  provinces(countryCode: string) {
    return unwrap<string[]>(api.get('/lookups/provinces', { params: { countryCode } }))
  },
}
