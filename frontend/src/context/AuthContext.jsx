import { createContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('communityhub:user')) } catch { return null }
  })
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('communityhub:token')))

  useEffect(() => {
    const token = localStorage.getItem('communityhub:token')
    if (!token) return
    apiRequest('/api/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('communityhub:token')
        localStorage.removeItem('communityhub:user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  async function authenticate(path, payload) {
    const data = await apiRequest(path, { method: 'POST', body: JSON.stringify(payload) })
    localStorage.setItem('communityhub:token', data.token)
    localStorage.setItem('communityhub:user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  function logout() {
    localStorage.removeItem('communityhub:token')
    localStorage.removeItem('communityhub:user')
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, login: (payload) => authenticate('/api/auth/login', payload), register: (payload) => authenticate('/api/auth/register', payload), logout }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
