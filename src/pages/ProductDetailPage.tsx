import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getProduct } from '../api/products'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { formatPrice } from '../format'
import type { Product } from '../types'

// key={id} en la página reinicia el estado al cambiar de producto
export function ProductDetailPage() {
  const { id } = useParams()
  if (!Number.isInteger(Number(id)) || Number(id) < 1) {
    return (
      <div className="p-6">
        <p className="mb-3 text-red-600">Producto no encontrado</p>
        {backLink}
      </div>
    )
  }
  return <ProductDetail key={id} id={id} />
}

const backLink = (
  <Link to="/" className="text-zinc-600 hover:text-violet-600 hover:underline">← Volver a productos</Link>
)

function ProductDetail({ id }: { id: string | undefined }) {
  const { addItem } = useCart()
  const { show } = useToast()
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

  if (error) {
    return (
      <div className="p-6">
        <p className="mb-3 text-red-600">{error}</p>
        {backLink}
      </div>
    )
  }
  if (!product) return <p className="p-6">Cargando…</p>

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-3 p-6">
      {backLink}
      <img src={product.thumbnail} alt={product.title} className="h-64 object-contain" />
      <h1 className="text-2xl font-bold">{product.title}</h1>
      <p>{product.description}</p>
      <p className="text-xl text-zinc-700">{formatPrice(product.price)}</p>
      <button
        onClick={() => {
          addItem(product)
          show(`Agregado: ${product.title}`)
        }}
        className="rounded-lg bg-violet-600 px-3 py-2 font-medium text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
      >
        Agregar al carrito
      </button>
    </article>
  )
}
