import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { AuthProvider, useAuth } from './AuthContext'
import { login, getMe } from '../api/auth'
import { ApiError } from '../api/client'
import type { User } from '../types'

vi.mock('../api/auth')

const emily: User = { id: 1, username: 'emilys', firstName: 'Emily', lastName: 'J', email: 'e@x.com', image: 'i' }

function Probe() {
  const { status, user, login, logout } = useAuth()
  const [error, setError] = useState('')
  return (
    <>
      <p data-testid="status">{status}</p>
      <p>{user?.firstName}</p>
      <p>{error}</p>
      <button onClick={() => login('emilys', 'emilyspass').catch((e: Error) => setError(e.message))}>login</button>
      <button onClick={logout}>logout</button>
    </>
  )
}

const renderProbe = () => render(<AuthProvider><Probe /></AuthProvider>)

describe('AuthProvider', () => {
  it('login exitoso guarda token y usuario', async () => {
    vi.mocked(login).mockResolvedValue({ user: emily, token: 'tok' })
    renderProbe()
    await screen.findByText('anonymous')
    await userEvent.click(screen.getByText('login'))
    expect(await screen.findByText('authenticated')).toBeInTheDocument()
    expect(screen.getByText('Emily')).toBeInTheDocument()
    expect(localStorage.getItem('react-shop:token')).toBe('tok')
  })

  it('login fallido muestra el error y sigue anónimo', async () => {
    vi.mocked(login).mockRejectedValue(new Error('Invalid credentials'))
    renderProbe()
    await screen.findByText('anonymous')
    await userEvent.click(screen.getByText('login'))
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument()
    expect(screen.getByTestId('status')).toHaveTextContent('anonymous')
  })

  it('token válido en localStorage restaura la sesión', async () => {
    localStorage.setItem('react-shop:token', 'tok')
    vi.mocked(getMe).mockResolvedValue(emily)
    renderProbe()
    expect(screen.getByTestId('status')).toHaveTextContent('checking')
    expect(await screen.findByText('authenticated')).toBeInTheDocument()
  })

  it('token inválido en /auth/me deja la sesión anónima', async () => {
    localStorage.setItem('react-shop:token', 'bad')
    vi.mocked(getMe).mockRejectedValue(new ApiError('Invalid/Expired Token!', 401))
    renderProbe()
    expect(await screen.findByText('anonymous')).toBeInTheDocument()
    expect(localStorage.getItem('react-shop:token')).toBeNull()
  })

  it('un fallo de red en /auth/me no borra el token', async () => {
    localStorage.setItem('react-shop:token', 'tok')
    vi.mocked(getMe).mockRejectedValue(new TypeError('Failed to fetch'))
    renderProbe()
    expect(await screen.findByText('anonymous')).toBeInTheDocument()
    expect(localStorage.getItem('react-shop:token')).toBe('tok')
  })

  it('un 500 en /auth/me no borra el token', async () => {
    localStorage.setItem('react-shop:token', 'tok')
    vi.mocked(getMe).mockRejectedValue(new ApiError('Error 500', 500))
    renderProbe()
    expect(await screen.findByText('anonymous')).toBeInTheDocument()
    expect(localStorage.getItem('react-shop:token')).toBe('tok')
  })

  it('logout borra el token y conserva el carrito', async () => {
    const cart = JSON.stringify([{ id: 1, title: 'a', price: 1, thumbnail: 't', quantity: 1 }])
    localStorage.setItem('react-shop:cart', cart)
    vi.mocked(login).mockResolvedValue({ user: emily, token: 'tok' })
    renderProbe()
    await screen.findByText('anonymous')
    await userEvent.click(screen.getByText('login'))
    await screen.findByText('authenticated')
    await userEvent.click(screen.getByText('logout'))
    expect(screen.getByTestId('status')).toHaveTextContent('anonymous')
    expect(localStorage.getItem('react-shop:token')).toBeNull()
    expect(localStorage.getItem('react-shop:cart')).toBe(cart)
  })

  it('un getMe tardío no pisa un login hecho mientras tanto', async () => {
    localStorage.setItem('react-shop:token', 'stale')
    let rejectMe!: (e: Error) => void
    vi.mocked(getMe).mockReturnValue(new Promise((_, rej) => (rejectMe = rej)))
    vi.mocked(login).mockResolvedValue({ user: emily, token: 'fresh' })
    renderProbe()
    await userEvent.click(screen.getByText('login'))
    await screen.findByText('authenticated')
    rejectMe(new Error('Invalid token'))
    await new Promise((r) => setTimeout(r, 0))
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated')
    expect(localStorage.getItem('react-shop:token')).toBe('fresh')
  })

  it('login y logout mantienen su identidad entre renders', async () => {
    const seen: unknown[] = []
    function Spy() {
      const { login, logout, status } = useAuth()
      seen.push(login, logout)
      return <p>{status}</p>
    }
    render(<AuthProvider><Spy /></AuthProvider>)
    await screen.findByText('anonymous')
    expect(seen.length).toBeGreaterThan(2)
    expect(new Set(seen).size).toBe(2)
  })
})
