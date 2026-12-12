import { describe, it, expect } from 'vitest'
import { cartReducer, type CartState } from './CartContext'
import type { Product } from '../types'

const phone: Product = { id: 1, title: 'iPhone 9', description: 'd', price: 549, thumbnail: 't.jpg', images: [] }
const empty: CartState = { items: [] }
const withPhone: CartState = cartReducer(empty, { type: 'ADD_ITEM', product: phone })

describe('cartReducer', () => {
  it('ADD_ITEM agrega un producto nuevo con quantity 1', () => {
    expect(withPhone.items).toEqual([{ id: 1, title: 'iPhone 9', price: 549, thumbnail: 't.jpg', quantity: 1 }])
  })

  it('ADD_ITEM repetido suma 1 a quantity', () => {
    const s = cartReducer(withPhone, { type: 'ADD_ITEM', product: phone })
    expect(s.items).toHaveLength(1)
    expect(s.items[0].quantity).toBe(2)
  })

  it('UPDATE_QUANTITY cambia la cantidad', () => {
    const s = cartReducer(withPhone, { type: 'UPDATE_QUANTITY', id: 1, quantity: 5 })
    expect(s.items[0].quantity).toBe(5)
  })

  it('UPDATE_QUANTITY con 0 elimina el ítem', () => {
    expect(cartReducer(withPhone, { type: 'UPDATE_QUANTITY', id: 1, quantity: 0 }).items).toEqual([])
  })

  it('REMOVE_ITEM elimina por id', () => {
    expect(cartReducer(withPhone, { type: 'REMOVE_ITEM', id: 1 }).items).toEqual([])
  })

  it('CLEAR vacía el carrito', () => {
    expect(cartReducer(withPhone, { type: 'CLEAR' }).items).toEqual([])
  })

  it('no muta el estado anterior', () => {
    const before = structuredClone(withPhone)
    cartReducer(withPhone, { type: 'ADD_ITEM', product: phone })
    expect(withPhone).toEqual(before)
  })
})
