import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddToCartButton } from './AddToCartButton'
import type { Product } from '../types'

const phone: Product = { id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't.jpg', images: [] }

describe('AddToCartButton', () => {
  it('llama a onAdd y confirma con un mensaje', async () => {
    const onAdd = vi.fn()
    render(<AddToCartButton product={phone} onAdd={onAdd} />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await userEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    expect(onAdd).toHaveBeenCalledWith(phone)
    expect(screen.getByRole('status')).toHaveTextContent('Agregado al carrito')
  })
})
