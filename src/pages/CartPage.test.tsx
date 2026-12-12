import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { CartProvider } from '../context/CartContext'
import { CartPage } from './CartPage'
import { ProductDetailPage } from './ProductDetailPage'
import { ToastProvider } from '../context/ToastContext'
import { getProduct } from '../api/products'

vi.mock('../api/products')

const seed = () =>
  localStorage.setItem(
    'react-shop:cart',
    JSON.stringify([
      { id: 1, title: 'iPhone 9', price: 549, thumbnail: 't', quantity: 2 },
      { id: 2, title: 'Mascara', price: 9.99, thumbnail: 't', quantity: 1 },
    ]),
  )

const renderPage = () =>
  render(
    <MemoryRouter>
      <CartProvider>
        <CartPage />
      </CartProvider>
    </MemoryRouter>,
  )

describe('CartPage', () => {
  it('muestra ítems y total correcto', () => {
    seed()
    renderPage()
    expect(screen.getByText('iPhone 9')).toBeInTheDocument()
    expect(screen.getByText('Mascara')).toBeInTheDocument()
    expect(screen.getByText('Total: $1,107.99')).toBeInTheDocument()
  })

  it('mensaje de carrito vacío', () => {
    renderPage()
    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
  })

  it('Eliminar quita el ítem', async () => {
    seed()
    renderPage()
    await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    expect(screen.queryByText('iPhone 9')).not.toBeInTheDocument()
    expect(screen.getByText('Total: $9.99')).toBeInTheDocument()
  })

  it('Sumar uno actualiza el total', async () => {
    seed()
    renderPage()
    await userEvent.click(screen.getAllByRole('button', { name: 'Sumar uno' })[0])
    expect(screen.getByText('Total: $1,656.99')).toBeInTheDocument()
  })

  it('Finalizar compra vacía el carrito', async () => {
    seed()
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }))
    expect(screen.getByText('¡Gracias por tu compra!')).toBeInTheDocument()
    expect(localStorage.getItem('react-shop:cart')).toBe('[]')
  })

  it('Vaciar pide confirmación y Cancelar conserva el carrito', async () => {
    seed()
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Vaciar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByText('Total: $1,107.99')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Vaciar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
  })

  it('tiene título, link a seguir comprando y los títulos enlazan al producto', () => {
    seed()
    renderPage()
    expect(screen.getByRole('heading', { name: 'Carrito' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Seguir comprando' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'iPhone 9' })).toHaveAttribute('href', '/products/1')
  })

  it('tras la compra ofrece seguir comprando', async () => {
    seed()
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }))
    expect(screen.getByRole('link', { name: 'Seguir comprando' })).toHaveAttribute('href', '/')
  })

  it('el botón de eliminar es solo un icono (sin texto visible)', () => {
    seed()
    renderPage()
    expect(screen.getAllByRole('button', { name: 'Eliminar' })[0]).toHaveTextContent(/^\s*$/)
  })

  it('al abrir un producto desde el carrito, el detalle vuelve al carrito', async () => {
    seed()
    vi.mocked(getProduct).mockResolvedValue({ id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't', images: [] })
    render(
      <MemoryRouter initialEntries={['/cart']}>
        <ToastProvider><CartProvider>
          <Routes>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Routes>
        </CartProvider></ToastProvider>
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByRole('link', { name: 'iPhone 9' }))
    expect(await screen.findByRole('link', { name: 'Volver al carrito' })).toHaveAttribute('href', '/cart')
  })
})
