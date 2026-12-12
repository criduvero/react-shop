import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { getProduct } from '../api/products'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../format'
import type { Product } from '../types'

// key={id} en la página reinicia el estado al cambiar de producto
export function ProductDetailPage() {
  const { id } = useParams()
  return <ProductDetail key={id} id={id} />
}

function ProductDetail({ id }: { id: string | undefined }) {
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getProduct(Number(id)).then(
      (p) => !cancelled && setProduct(p),
      (e: Error) => !cancelled && setError(e.message),
    )
    return () => {
      cancelled = true
    }
  }, [id])

  if (error) return <p className="p-6 text-red-600">{error}</p>
  if (!product) return <p className="p-6">Cargando…</p>

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-3 p-6">
      <img src={product.thumbnail} alt={product.title} className="h-64 object-contain" />
      <h1 className="text-2xl font-bold">{product.title}</h1>
      <p>{product.description}</p>
      <p className="text-xl">{formatPrice(product.price)}</p>
      <button onClick={() => addItem(product)} className="rounded bg-blue-600 px-3 py-2 text-white">
        Agregar al carrito
      </button>
    </article>
  )
}
