import { createContext, useContext, useEffect, useState } from 'react'
import {
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
  updateMyProfile as updateProfileRequest,
} from '../utils/auth.js'

const AuthContext = createContext(null)
const TOKEN_KEY = 'communityhub:token'

function readToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function saveToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    throw new Error('Your browser could not save the login session')
  }
}

function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(readToken()))

  useEffect(() => {
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    let active = true

    getCurrentUser(token)
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (!active) return

        if (error.status === 401 || error.status === 403) {
          saveToken(null)
          setToken(null)
        }

        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  async function authenticate(action, details) {
    const result = await action(details)
    saveToken(result.token)
    setToken(result.token)
    setUser(result.user)
    return result.user
  }

  function login(details) {
    return authenticate(loginRequest, details)
  }

  function register(details) {
    return authenticate(registerRequest, details)
  }

  async function updateProfile(changes) {
    const result = await updateProfileRequest(token, changes)
    setUser(result.user)
    return result.user
  }

  function logout() {
    saveToken(null)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}

export { AuthProvider, useAuth }
