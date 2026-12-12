import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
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
})
