import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { ProductCard } from './ProductCard'
import type { Product } from '../types'

const phone: Product = { id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't.jpg', images: [] }

describe('ProductCard', () => {
  it('muestra título y precio', () => {
    render(<MemoryRouter><ProductCard product={phone} onAdd={vi.fn()} /></MemoryRouter>)
    expect(screen.getByText('iPhone 9')).toBeInTheDocument()
    expect(screen.getByText('$549.00')).toBeInTheDocument()
  })

  it('Agregar llama a onAdd con el producto', async () => {
    const onAdd = vi.fn()
    render(<MemoryRouter><ProductCard product={phone} onAdd={onAdd} /></MemoryRouter>)
    await userEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    expect(onAdd).toHaveBeenCalledWith(phone)
  })

  it('Agregar no navega al detalle', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<ProductCard product={phone} onAdd={vi.fn()} />} />
          <Route path="/products/:id" element={<p>Detalle</p>} />
        </Routes>
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    expect(screen.queryByText('Detalle')).not.toBeInTheDocument()
    expect(screen.getByText('iPhone 9')).toBeInTheDocument()
  })
})
