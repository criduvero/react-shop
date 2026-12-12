import { Link } from 'react-router'
import { formatPrice } from '../format'
import type { Product } from '../types'

export function ProductCard({ product, onAdd }: { product: Product; onAdd(product: Product): void }) {
  return (
    <article className="flex flex-col gap-2 rounded border border-gray-200 p-4">
      <img src={product.thumbnail} alt={product.title} className="h-40 w-full object-contain" />
      <Link to={`/products/${product.id}`} className="font-medium hover:underline">
        {product.title}
      </Link>
      <p className="text-gray-700">{formatPrice(product.price)}</p>
      <button
        onClick={() => onAdd(product)}
        className="mt-auto rounded bg-blue-600 px-3 py-2 text-white"
      >
        Agregar al carrito
      </button>
    </article>
  )
}
