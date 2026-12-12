import { createContext, useContext, useEffect, useReducer, useRef, type ReactNode } from 'react'
import { getMe, login as apiLogin } from '../api/auth'
import type { User } from '../types'

export type AuthStatus = 'checking' | 'authenticated' | 'anonymous'
export type AuthState = { user: User | null; token: string | null; status: AuthStatus }
export type AuthAction =
  | { type: 'LOGIN_SUCCESS'; user: User; token: string }
  | { type: 'LOGOUT' }
  | { type: 'RESTORE_DONE' }

const TOKEN_KEY = 'react-shop:token'

export function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return { user: action.user, token: action.token, status: 'authenticated' }
    case 'LOGOUT':
    case 'RESTORE_DONE':
      return { user: null, token: null, status: 'anonymous' }
    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}

type AuthContextValue = {
  user: User | null
  status: AuthStatus
  login(username: string, password: string): Promise<void>
  logout(): void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, { user: null, token: null, status: 'checking' })
  const cancelRestore = useRef(() => {})

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      dispatch({ type: 'RESTORE_DONE' })
      return
    }
    let cancelled = false
    cancelRestore.current = () => {
      cancelled = true
    }
    getMe(token).then(
      (user) => {
        if (!cancelled) dispatch({ type: 'LOGIN_SUCCESS', user, token })
      },
      () => {
        if (cancelled) return
        localStorage.removeItem(TOKEN_KEY)
        dispatch({ type: 'LOGOUT' })
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  const value: AuthContextValue = {
    user: state.user,
    status: state.status,
    async login(username, password) {
      const { user, token } = await apiLogin(username, password)
      cancelRestore.current() // un getMe tardío no debe pisar este login
      localStorage.setItem(TOKEN_KEY, token)
      dispatch({ type: 'LOGIN_SUCCESS', user, token })
    },
    logout() {
      cancelRestore.current()
      localStorage.removeItem(TOKEN_KEY)
      dispatch({ type: 'LOGOUT' })
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
