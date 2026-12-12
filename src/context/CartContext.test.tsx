import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartProvider, useCart } from './CartContext'
import type { Product } from '../types'

const phone: Product = { id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't.jpg', images: [] }

function Probe() {
  const { totalItems, totalPrice, addItem } = useCart()
  return (
    <>
      <p data-testid="items">{totalItems}</p>
      <p data-testid="price">{totalPrice}</p>
      <button onClick={() => addItem(phone)}>add</button>
    </>
  )
}

const renderProbe = () => render(<CartProvider><Probe /></CartProvider>)

describe('CartProvider', () => {
  it('calcula totalItems y totalPrice', async () => {
    renderProbe()
    await userEvent.click(screen.getByText('add'))
    await userEvent.click(screen.getByText('add'))
    expect(screen.getByTestId('items')).toHaveTextContent('2')
    expect(screen.getByTestId('price')).toHaveTextContent('1098')
  })

  it('persiste en localStorage', async () => {
    renderProbe()
    await userEvent.click(screen.getByText('add'))
    expect(JSON.parse(localStorage.getItem('react-shop:cart')!)).toHaveLength(1)
  })

  it('carga el carrito guardado', () => {
    localStorage.setItem('react-shop:cart', JSON.stringify([{ id: 1, title: 'iPhone 9', price: 549, thumbnail: 't', quantity: 3 }]))
    renderProbe()
    expect(screen.getByTestId('items')).toHaveTextContent('3')
  })

  it('carrito corrupto arranca vacío', () => {
    localStorage.setItem('react-shop:cart', '{no json')
    renderProbe()
    expect(screen.getByTestId('items')).toHaveTextContent('0')
  })

  it('carrito que no es un array arranca vacío', () => {
    localStorage.setItem('react-shop:cart', '{"a":1}')
    renderProbe()
    expect(screen.getByTestId('items')).toHaveTextContent('0')
  })

  it('useCart fuera del provider lanza error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow('useCart debe usarse dentro de CartProvider')
  })

  it('ignora elementos inválidos del carrito guardado', () => {
    localStorage.setItem(
      'react-shop:cart',
      JSON.stringify([null, 5, { id: 2 }, { id: 1, title: 'a', price: 10, thumbnail: 't', quantity: 2 }]),
    )
    renderProbe()
    expect(screen.getByTestId('items')).toHaveTextContent('2')
    expect(screen.getByTestId('price')).toHaveTextContent('20')
  })

  it('las acciones mantienen su identidad entre renders', async () => {
    const seen: unknown[] = []
    function Spy() {
      const { addItem, removeItem, updateQuantity, clear, totalItems } = useCart()
      seen.push(addItem, removeItem, updateQuantity, clear)
      return <button onClick={() => addItem(phone)}>{totalItems}</button>
    }
    render(<CartProvider><Spy /></CartProvider>)
    await userEvent.click(screen.getByRole('button'))
    expect(seen.length).toBe(8)
    expect(new Set(seen).size).toBe(4)
  })
})
