import { environment } from '@/lib/env.js'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}
let csrf = null
let refresh = null

async function request(path, method = 'GET', body, timeoutMs = 15000, responseType = 'json') {
  if (!environment.success) throw new Error('Configure VITE_API_BASE_URL and restart the frontend.')
  const headers = {}
  const multipart = body instanceof FormData
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-CSRF-TOKEN'] = await csrfToken()
  const response = await fetch(environment.data.VITE_API_BASE_URL.replace(/\/$/, '') + path, {
    method,
    credentials: 'include',
    cache: 'no-store',
    headers,
    body: body === undefined ? undefined : multipart ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (response.ok && responseType === 'blob') return response.blob()
  const value = await response.json().catch(() => ({}))
  if (!response.ok) {
    const errors = value.errors ? Object.values(value.errors).flat().join(' ') : null
    throw new ApiError(
      errors || value.title || 'The request could not be completed.',
      response.status,
    )
  }
  return value
}
function csrfToken() {
  csrf ??= request('/api/auth/csrf')
    .then((r) => r.data.token)
    .catch((error) => {
      csrf = null
      throw error
    })
  return csrf
}
async function identityRequest(path, body) {
  // An expired access cookie changes the antiforgery identity to anonymous.
  csrf = null
  try {
    return await request(path, 'POST', body)
  } finally {
    csrf = null
  }
}
export async function refreshSession() {
  refresh ??= identityRequest('/api/auth/refresh')
    .then((r) => r.data)
    .finally(() => {
      refresh = null
    })
  return refresh
}
export async function protectedRequest(
  path,
  method = 'GET',
  body,
  timeoutMs = 15000,
  responseType = 'json',
) {
  try {
    return await request(path, method, body, timeoutMs, responseType)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error
    try {
      await refreshSession()
    } catch (refreshError) {
      window.dispatchEvent(new Event('auth:ended'))
      throw refreshError
    }
    return request(path, method, body, timeoutMs, responseType)
  }
}
export const authApi = {
  session: async () => {
    const result = await request('/api/auth/session')
    // A refresh cookie may outlive the access cookie. Cookies remain inaccessible to JavaScript.
    if (result.data.user) return result.data.user
    if (!result.data.canRefresh) return null
    try {
      return await refreshSession()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },
  login: (body) => identityRequest('/api/auth/login', body),
  register: (body) => identityRequest('/api/auth/register', body),
  logout: () => identityRequest('/api/auth/logout'),
  forgot: (email) => request('/api/auth/forgot-password', 'POST', { email }),
  reset: (body) => identityRequest('/api/auth/reset-password', body),
  profile: (body) => protectedRequest('/api/users/profile', 'PUT', body),
  changePassword: async (body) => {
    try {
      return await protectedRequest('/api/users/change-password', 'PUT', body)
    } finally {
      csrf = null
    }
  },
}
