import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/services/auth-api.js'
import { AuthContext } from './auth-context.js'

// Share bootstrap across StrictMode mounts; concurrent refreshes must not reuse a rotated token.
let bootstrap = null
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const queries = useQueryClient()
  useEffect(() => {
    let active = true
    bootstrap ??= authApi.session().finally(() => {
      bootstrap = null
    })
    bootstrap
      .then((value) => {
        if (active) {
          setUser(value)
          setError(null)
        }
      })
      .catch((reason) => {
        if (active) setError(reason.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [attempt])
  useEffect(() => {
    const ended = () => {
      setUser(null)
      queries.clear()
    }
    window.addEventListener('auth:ended', ended)
    return () => window.removeEventListener('auth:ended', ended)
  }, [queries])
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        setUser,
        retry: () => {
          setLoading(true)
          setAttempt((value) => value + 1)
        },
        login: async (body) => {
          const response = await authApi.login(body)
          queries.clear()
          setUser(response.data)
          setError(null)
        },
        register: async (body) => {
          const response = await authApi.register(body)
          queries.clear()
          setUser(response.data)
          setError(null)
        },
        logout: async () => {
          await authApi.logout()
          queries.clear()
          setUser(null)
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
