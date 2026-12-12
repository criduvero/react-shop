import { Link } from 'react-router'
import { formatPrice } from '../format'
import type { Product } from '../types'

export function ProductCard({ product, onAdd }: { product: Product; onAdd(product: Product): void }) {
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4 transition hover:shadow-md">
      <img src={product.thumbnail} alt={product.title} className="h-40 w-full object-contain" />
      <Link to={`/products/${product.id}`} className="font-medium text-zinc-900 hover:text-violet-600">
        {product.title}
      </Link>
      <p className="text-zinc-600">{formatPrice(product.price)}</p>
      <button
        onClick={() => onAdd(product)}
        className="mt-auto rounded-lg bg-violet-600 px-3 py-2 font-medium text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
      >
        Agregar al carrito
      </button>
    </article>
  )
}
