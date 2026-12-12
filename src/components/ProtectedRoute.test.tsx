import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AuthProvider } from '../context/AuthContext'
import { ProtectedRoute } from './ProtectedRoute'
import { getMe } from '../api/auth'

vi.mock('../api/auth')

const renderApp = () =>
  render(
    <MemoryRouter initialEntries={['/cart']}>
      <AuthProvider>
        <Routes>
          <Route path="/cart" element={<ProtectedRoute><p>Carrito</p></ProtectedRoute>} />
          <Route path="/login" element={<p>Login page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

describe('ProtectedRoute', () => {
  it('redirige a /login sin sesión', async () => {
    renderApp()
    expect(await screen.findByText('Login page')).toBeInTheDocument()
  })

  it('muestra el contenido con sesión', async () => {
    localStorage.setItem('react-shop:token', 'tok')
    vi.mocked(getMe).mockResolvedValue({ id: 1, username: 'e', firstName: 'Emily', lastName: 'J', email: 'e', image: 'i' })
    renderApp()
    expect(screen.getByText('Cargando…')).toBeInTheDocument()
    expect(await screen.findByText('Carrito')).toBeInTheDocument()
    expect(screen.queryByText('Login page')).not.toBeInTheDocument()
  })
})
