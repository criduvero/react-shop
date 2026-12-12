import { useState } from 'react'
import { Link } from 'react-router'
import { ConfirmButton } from '../components/ConfirmButton'
import { CartItem } from '../components/CartItem'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'

const keepShopping = (
  <Link to="/" className="text-blue-600 underline">Seguir comprando</Link>
)

export function CartPage() {
  const { items, totalPrice, removeItem, updateQuantity, clear } = useCart()
  const [purchased, setPurchased] = useState(false)

  if (purchased) {
    return (
      <div className="p-6 text-center">
        <p className="text-xl">¡Gracias por tu compra!</p>
        {keepShopping}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="p-6 text-center">
        <h1 className="mb-2 text-2xl font-bold">Carrito</h1>
        <p>Tu carrito está vacío</p>
        {keepShopping}
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-3xl p-6">
      <h1 className="mb-2 text-2xl font-bold">Carrito</h1>
      <ul>
        {items.map((item) => (
          <CartItem key={item.id} item={item} onRemove={removeItem} onQuantityChange={updateQuantity} />
        ))}
      </ul>
      <p className="mt-4 text-right text-xl font-bold">Total: {formatPrice(totalPrice)}</p>
      <div className="mt-4 flex justify-end gap-2">
        <ConfirmButton label="Vaciar" onConfirm={clear} className="rounded border border-gray-300 px-4 py-2" />
        <button
          onClick={() => {
            clear()
            setPurchased(true)
          }}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          Finalizar compra
        </button>
      </div>
      <p className="mt-4 text-right">{keepShopping}</p>
    </section>
  )
}
