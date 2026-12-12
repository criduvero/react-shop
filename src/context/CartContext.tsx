import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { CartItem, Product } from '../types'

export type CartState = { items: CartItem[] }

export type CartAction =
  | { type: 'ADD_ITEM'; product: Product }
  | { type: 'REMOVE_ITEM'; id: number }
  | { type: 'UPDATE_QUANTITY'; id: number; quantity: number }
  | { type: 'CLEAR' }

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { id, title, price, thumbnail } = action.product
      const exists = state.items.some((i) => i.id === id)
      return {
        items: exists
          ? state.items.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i))
          : [...state.items, { id, title, price, thumbnail, quantity: 1 }],
      }
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter((i) => i.id !== action.id) }
    case 'UPDATE_QUANTITY':
      return {
        items:
          action.quantity < 1
            ? state.items.filter((i) => i.id !== action.id)
            : state.items.map((i) => (i.id === action.id ? { ...i, quantity: action.quantity } : i)),
      }
    case 'CLEAR':
      return { items: [] }
    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}

const STORAGE_KEY = 'react-shop:cart'

const isCartItem = (x: unknown): x is CartItem => {
  const i = x as Partial<CartItem> | null
  return (
    typeof i === 'object' && i !== null &&
    typeof i.id === 'number' && typeof i.title === 'string' && typeof i.thumbnail === 'string' &&
    typeof i.price === 'number' && typeof i.quantity === 'number' && i.quantity >= 1
  )
}

function loadCart(): CartState {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return { items: Array.isArray(parsed) ? parsed.filter(isCartItem) : [] }
  } catch {
    return { items: [] }
  }
}

type CartContextValue = {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  addItem(product: Product): void
  removeItem(id: number): void
  updateQuantity(id: number, quantity: number): void
  clear(): void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items))
  }, [state.items])

  const addItem = useCallback((product: Product) => dispatch({ type: 'ADD_ITEM', product }), [])
  const removeItem = useCallback((id: number) => dispatch({ type: 'REMOVE_ITEM', id }), [])
  const updateQuantity = useCallback(
    (id: number, quantity: number) => dispatch({ type: 'UPDATE_QUANTITY', id, quantity }),
    [],
  )
  const clear = useCallback(() => dispatch({ type: 'CLEAR' }), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      totalItems: state.items.reduce((n, i) => n + i.quantity, 0),
      totalPrice: state.items.reduce((n, i) => n + i.quantity * i.price, 0),
      addItem,
      removeItem,
      updateQuantity,
      clear,
    }),
    [state.items, addItem, removeItem, updateQuantity, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
