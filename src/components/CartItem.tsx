import { Link } from 'react-router'
import { formatPrice } from '../format'
import { ConfirmButton } from './ConfirmButton'
import type { CartItem as CartItemData } from '../types'

type Props = {
  item: CartItemData
  onRemove(id: number): void
  onQuantityChange(id: number, quantity: number): void
}

export function CartItem({ item, onRemove, onQuantityChange }: Props) {
  const btn = 'rounded border border-gray-300 px-2'
  return (
    <li className="flex items-center gap-4 border-b border-gray-200 py-3">
      <img src={item.thumbnail} alt="" className="h-12 w-12 object-contain" />
      <div className="flex-1">
        <Link to={`/products/${item.id}`} className="font-medium hover:underline">{item.title}</Link>
        <p className="text-sm text-gray-600">{formatPrice(item.price)}</p>
      </div>
      <div className="flex items-center gap-2">
        <button aria-label="Restar uno" className={btn} onClick={() => onQuantityChange(item.id, item.quantity - 1)}>−</button>
        <span>{item.quantity}</span>
        <button aria-label="Sumar uno" className={btn} onClick={() => onQuantityChange(item.id, item.quantity + 1)}>+</button>
      </div>
      <p className="w-24 text-right">{formatPrice(item.price * item.quantity)}</p>
      <ConfirmButton label="Eliminar" className="text-red-600" onConfirm={() => onRemove(item.id)} />
    </li>
  )
}
