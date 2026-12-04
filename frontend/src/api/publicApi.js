import { apiClient } from './client'

export const publicApi = {
  getStatistics: (options = {}) =>
    apiClient
      .get('/public/statistics', {
        ...options,
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
          ...(options.headers || {}),
        },
      })
      .then((r) => r.data),
}
