import { createContext, useContext, useEffect, useState } from 'react'
import { user as defaultProfile } from './data/mock'
import { apiRequest } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(defaultProfile)
  const [ready, setReady] = useState(false)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    const restoreSession = async () => {
      try {
        await apiRequest('/auth/csrf/')
        const user = await apiRequest('/auth/me/')
        if (active) {
          setSession(user)
          setProfile(user)
          setAuthError('')
        }
      } catch (error) {
        if (active) {
          setSession(null)
          if (error.status !== 401 && error.status !== 403) setAuthError(error.message)
        }
      } finally {
        if (active) setReady(true)
      }
    }
    restoreSession()
    return () => { active = false }
  }, [])

  const signIn = async (email, password) => {
    const { user } = await apiRequest('/auth/login/', { method: 'POST', body: { email, password } })
    setSession(user)
    setProfile(user)
    setAuthError('')
    return user
  }

  const signUp = async ({ name, email, password }) => {
    const { user } = await apiRequest('/auth/signup/', { method: 'POST', body: { name, email, password } })
    setSession(user)
    setProfile(user)
    setAuthError('')
    return user
  }

  const signOut = async () => {
    await apiRequest('/auth/logout/', { method: 'POST', body: {} })
    setSession(null)
  }

  const updateProfile = async (nextProfile) => {
    const user = await apiRequest('/auth/me/', {
      method: 'PATCH',
      body: { name: nextProfile.name, email: nextProfile.email },
    })
    setProfile(user)
    setSession(user)
    return user
  }

  const value = {
    session,
    profile,
    ready,
    authError,
    signIn,
    signUp,
    signOut,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
