import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'checking') return <p className="p-6">Cargando…</p>
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location }} />
  return <>{children}</>
}
