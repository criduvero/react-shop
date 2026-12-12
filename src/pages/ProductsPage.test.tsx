import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { CartProvider } from '../context/CartContext'
import { ToastProvider } from '../context/ToastContext'
import { ProductsPage } from './ProductsPage'
import { getProducts } from '../api/products'
import type { Product } from '../types'

vi.mock('../api/products')

const phone: Product = { id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't.jpg', images: [] }

const renderPage = () =>
  render(
    <MemoryRouter>
      <ToastProvider>
        <CartProvider>
          <ProductsPage />
        </CartProvider>
      </ToastProvider>
    </MemoryRouter>,
  )

describe('ProductsPage', () => {
  it('muestra Cargando… y luego los productos', async () => {
    vi.mocked(getProducts).mockResolvedValue([phone])
    renderPage()
    expect(screen.getByText('Cargando…')).toBeInTheDocument()
    expect(await screen.findByText('iPhone 9')).toBeInTheDocument()
    expect(screen.queryByText('Cargando…')).not.toBeInTheDocument()
  })

  it('muestra el error si la API falla', async () => {
    vi.mocked(getProducts).mockRejectedValue(new Error('Error 500'))
    renderPage()
    expect(await screen.findByText('Error 500')).toBeInTheDocument()
  })

  it('Agregar al carrito guarda el producto en el carrito', async () => {
    vi.mocked(getProducts).mockResolvedValue([phone])
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Agregar al carrito' }))
    expect(JSON.parse(localStorage.getItem('react-shop:cart')!)).toMatchObject([{ id: 1, quantity: 1 }])
    expect(screen.getByRole('status')).toHaveTextContent('Agregado: iPhone 9')
  })
})
