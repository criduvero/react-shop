import { Navigate, useLocation } from 'react-router'
import { LoginForm } from '../components/LoginForm'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { status, login } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/'

  if (status === 'authenticated') return <Navigate to={from} replace />

  return (
    <section className="p-6">
      <h1 className="mb-4 text-center text-2xl font-bold">Iniciar sesión</h1>
      <LoginForm onSubmit={login} />
      <p className="mt-4 text-center text-sm text-gray-500">
        Usuario de prueba: <code>emilys</code> / <code>emilyspass</code>
      </p>
    </section>
  )
}
