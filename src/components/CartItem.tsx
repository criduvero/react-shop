import { Minus, Plus, Trash2 } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { formatPrice } from '../format'
import { ConfirmButton } from './ConfirmButton'
import type { CartItem as CartItemData } from '../types'

type Props = {
  item: CartItemData
  onRemove(id: number): void
  onQuantityChange(id: number, quantity: number): void
}

export function CartItem({ item, onRemove, onQuantityChange }: Props) {
  const location = useLocation()
  const btn = 'rounded-md border border-zinc-300 p-1 transition hover:bg-violet-50'
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-zinc-200 py-3">
      <img src={item.thumbnail} alt="" className="h-12 w-12 object-contain" />
      <div className="min-w-40 flex-1">
        <Link to={`/products/${item.id}`} state={{ from: location.pathname }} className="font-medium text-zinc-900 hover:text-violet-600">{item.title}</Link>
        <p className="text-sm text-zinc-600">{formatPrice(item.price)}</p>
      </div>
      <div className="flex items-center gap-2">
        <button aria-label="Restar uno" className={btn} onClick={() => onQuantityChange(item.id, item.quantity - 1)}><Minus size={14} /></button>
        <span>{item.quantity}</span>
        <button aria-label="Sumar uno" className={btn} onClick={() => onQuantityChange(item.id, item.quantity + 1)}><Plus size={14} /></button>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <p className="w-24 text-right">{formatPrice(item.price * item.quantity)}</p>
        <ConfirmButton label="Eliminar" icon={Trash2} iconOnly className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50" onConfirm={() => onRemove(item.id)} />
      </div>
    </li>
  )
}
