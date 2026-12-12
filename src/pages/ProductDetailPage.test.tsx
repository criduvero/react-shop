import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes } from 'react-router'
import { CartProvider } from '../context/CartContext'
import { ToastProvider } from '../context/ToastContext'
import { ProductDetailPage } from './ProductDetailPage'
import { getProduct } from '../api/products'
import type { Product } from '../types'

vi.mock('../api/products')

const phone: Product = { id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't.jpg', images: [] }

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/products/99999']}>
      <ToastProvider><CartProvider>
        <Routes>
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Routes>
      </CartProvider></ToastProvider>
    </MemoryRouter>,
  )

describe('ProductDetailPage', () => {
  it('muestra el error si el producto no existe', async () => {
    vi.mocked(getProduct).mockRejectedValue(new Error("Product with id '99999' not found"))
    renderPage()
    expect(await screen.findByText("Product with id '99999' not found")).toBeInTheDocument()
  })

  it('muestra el producto', async () => {
    vi.mocked(getProduct).mockResolvedValue(phone)
    renderPage()
    expect(await screen.findByText('iPhone 9')).toBeInTheDocument()
    expect(screen.getByText('$549.00')).toBeInTheDocument()
    expect(getProduct).toHaveBeenCalledWith(99999)
  })

  it('al cambiar de id no muestra el producto ni el error anterior', async () => {
    vi.mocked(getProduct).mockResolvedValueOnce(phone).mockReturnValueOnce(new Promise(() => {}))
    render(
      <MemoryRouter initialEntries={['/products/1']}>
        <ToastProvider><CartProvider>
          <Link to="/products/2">siguiente</Link>
          <Routes>
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Routes>
        </CartProvider></ToastProvider>
      </MemoryRouter>,
    )
    expect(await screen.findByText('iPhone 9')).toBeInTheDocument()
    await userEvent.click(screen.getByText('siguiente'))
    expect(screen.getByText('Cargando…')).toBeInTheDocument()
    expect(screen.queryByText('iPhone 9')).not.toBeInTheDocument()
  })

  it('tiene link para volver al catálogo', async () => {
    vi.mocked(getProduct).mockResolvedValue(phone)
    renderPage()
    await screen.findByText('iPhone 9')
    expect(screen.getByRole('link', { name: /Volver a productos/ })).toHaveAttribute('href', '/')
  })

  it('el error también ofrece volver al catálogo', async () => {
    vi.mocked(getProduct).mockRejectedValue(new Error('boom'))
    renderPage()
    await screen.findByText('boom')
    expect(screen.getByRole('link', { name: /Volver a productos/ })).toBeInTheDocument()
  })

  it('un id no numérico muestra Producto no encontrado sin llamar a la API', async () => {
    vi.mocked(getProduct).mockClear()
    render(
      <MemoryRouter initialEntries={['/products/abc']}>
        <ToastProvider><CartProvider>
          <Routes>
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Routes>
        </CartProvider></ToastProvider>
      </MemoryRouter>,
    )
    expect(screen.getByText('Producto no encontrado')).toBeInTheDocument()
    expect(getProduct).not.toHaveBeenCalled()
  })

  it('vuelve al carrito si el producto se abrió desde el carrito', async () => {
    vi.mocked(getProduct).mockResolvedValue(phone)
    render(
      <MemoryRouter initialEntries={[{ pathname: '/products/1', state: { from: '/cart' } }]}>
        <ToastProvider><CartProvider>
          <Routes>
            <Route path="/products/:id" element={<ProductDetailPage />} />
          </Routes>
        </CartProvider></ToastProvider>
      </MemoryRouter>,
    )
    await screen.findByText('iPhone 9')
    expect(screen.getByRole('link', { name: 'Volver al carrito' })).toHaveAttribute('href', '/cart')
  })
})
