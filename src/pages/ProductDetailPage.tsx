import { useEffect, useState } from 'react'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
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
        <BackLink />
      </div>
    )
  }
  return <ProductDetail key={id} id={id} />
}

// Vuelve a donde se vino (carrito o listado); sin origen conocido, al listado
function BackLink() {
  const from = (useLocation().state as { from?: string } | null)?.from
  const toCart = from === '/cart'
  return (
    <Link to={toCart ? '/cart' : '/'} className="inline-flex items-center gap-2 text-zinc-600 hover:text-violet-600">
      <ArrowLeft size={18} /> {toCart ? 'Volver al carrito' : 'Volver a productos'}
    </Link>
  )
}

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
        <BackLink />
      </div>
    )
  }
  if (!product) return <p className="p-6">Cargando…</p>

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-3 p-6">
      <BackLink />
      <img src={product.thumbnail} alt={product.title} className="h-64 object-contain" />
      <h1 className="text-2xl font-bold">{product.title}</h1>
      <p>{product.description}</p>
      <p className="text-xl text-zinc-700">{formatPrice(product.price)}</p>
      <button
        onClick={() => {
          addItem(product)
          show(`Agregado: ${product.title}`)
        }}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2 font-medium text-white transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
      >
        <ShoppingBag size={18} /> Agregar al carrito
      </button>
    </article>
  )
}
