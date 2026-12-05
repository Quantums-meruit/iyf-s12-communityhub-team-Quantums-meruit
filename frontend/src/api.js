const configuredApiUrl = import.meta.env.VITE_API_URL?.trim()
const normalizedApiUrl = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, '').replace(/\/api$/, '')
  : ''

export const API_URL = (
  normalizedApiUrl || (import.meta.env.DEV ? 'http://localhost:3000' : '')
)

if (import.meta.env.PROD && !API_URL) {
  throw new Error('VITE_API_URL must be configured for production')
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('communityhub:token')
  const headers = new Headers(options.headers || {})
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', \`Bearer \${token}\`)

  const response = await fetch(\`\${API_URL}\${path}\`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.error || \`Request failed: \${response.status}\`)
  }
  return data
}
