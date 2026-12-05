const configuredApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
const API_BASE_URL = configuredApiUrl
  ? (configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`)
  : '/api'

async function request(path, { token, body, ...options } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.error || data.errors?.join(', ') || 'Request failed')
    error.status = response.status
    throw error
  }

  return data
}

export function login(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials })
}

export function register(details) {
  return request('/auth/register', { method: 'POST', body: details })
}

export function getCurrentUser(token) {
  return request('/auth/me', { token })
}

export function getMyProfile(token) {
  return request('/users/me', { token })
}

export function updateMyProfile(token, changes) {
  return request('/users/me', { method: 'PATCH', token, body: changes })
}
