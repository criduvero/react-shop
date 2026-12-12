import { useState } from 'react'
import { ArrowLeft, CreditCard, PackageCheck, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { ConfirmButton } from '../components/ConfirmButton'
import { CartItem } from '../components/CartItem'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'

const keepShopping = (
  <Link to="/" className="inline-flex items-center gap-2 text-zinc-600 hover:text-violet-600">
    <ArrowLeft size={18} /> Seguir comprando
  </Link>
)

export function CartPage() {
  const { items, totalPrice, removeItem, updateQuantity, clear } = useCart()
  const [purchased, setPurchased] = useState(false)

  if (purchased) {
    return (
      <div className="p-6 text-center">
        <PackageCheck size={48} className="mx-auto mb-2 text-violet-600" />
        <p className="mb-2 text-xl">¡Gracias por tu compra!</p>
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
        <ConfirmButton label="Vaciar" icon={Trash2} onConfirm={clear} className="rounded-lg border border-zinc-300 px-4 py-2 transition hover:bg-violet-50" />
        <button
          onClick={() => {
            clear()
            setPurchased(true)
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
        >
          <CreditCard size={18} /> Finalizar compra
        </button>
      </div>
      <p className="mt-4 text-right">{keepShopping}</p>
    </section>
  )
}
