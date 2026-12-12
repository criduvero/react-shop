import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AuthProvider } from '../context/AuthContext'
import { CartProvider } from '../context/CartContext'
import { Navbar } from './Navbar'
import { getMe } from '../api/auth'

vi.mock('../api/auth')

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <CartProvider>
          <Navbar />
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>,
  )

describe('Navbar', () => {
  it('sin sesión muestra Iniciar sesión', async () => {
    renderNavbar()
    expect(await screen.findByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('con sesión muestra saludo y Cerrar sesión cierra la sesión', async () => {
    localStorage.setItem('react-shop:token', 'tok')
    vi.mocked(getMe).mockResolvedValue({ id: 1, username: 'e', firstName: 'Emily', lastName: 'J', email: 'e', image: 'i' })
    renderNavbar()
    expect(await screen.findByText('Hola, Emily')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    expect(await screen.findByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('muestra la cantidad del carrito', () => {
    localStorage.setItem('react-shop:cart', JSON.stringify([{ id: 1, title: 'a', price: 1, thumbnail: 't', quantity: 3 }]))
    renderNavbar()
    expect(screen.getByRole('link', { name: 'Carrito' })).toHaveTextContent('3')
  })
})
