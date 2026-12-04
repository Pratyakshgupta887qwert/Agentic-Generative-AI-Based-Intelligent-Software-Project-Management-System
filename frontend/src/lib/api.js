import { z } from 'zod'
import { environment } from '@/lib/env.js'

const healthSchema = z.object({
  service: z.string(),
  status: z.enum(['healthy', 'unhealthy', 'degraded']),
  timestamp: z.iso.datetime({ offset: true }),
  checks: z.record(
    z.string(),
    z.object({
      status: z.string(),
      description: z.string().nullable(),
    }),
  ),
})

export async function getHealth(path, signal) {
  if (!environment.success) {
    throw new Error('Set VITE_API_BASE_URL in frontend/.env, then restart Vite.')
  }

  const baseUrl = environment.data.VITE_API_BASE_URL.replace(/\/$/, '')
  const response = await fetch(baseUrl + path, {
    signal: AbortSignal.any([AbortSignal.timeout(8000), ...(signal ? [signal] : [])]),
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(
      response.status === 503
        ? 'Service is unavailable. Check that it is running and configured.'
        : 'Health check failed (HTTP ' + response.status + ').',
    )
  }

  const health = healthSchema.parse(await response.json())
  if (health.status !== 'healthy') {
    throw new Error('Service reported an unhealthy status.')
  }
  return health
}
