import { LogIn } from 'lucide-react'
import { useState, type FormEvent } from 'react'

export function LoginForm({ onSubmit }: { onSubmit(username: string, password: string): Promise<void> }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSubmit(username, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const input =
    'mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-200'

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-sm flex-col gap-4">
      <label className="block text-sm font-medium">
        Usuario
        <input className={input} value={username} onChange={(e) => setUsername(e.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        Contraseña
        <input type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition hover:bg-violet-700 disabled:opacity-50"
      >
        <LogIn size={18} /> {loading ? 'Ingresando…' : 'Iniciar sesión'}
      </button>
    </form>
  )
}
