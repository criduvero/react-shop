import { useEffect, useState } from 'react'
import { getProducts } from '../api/products'
import { ProductCard } from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import type { Product } from '../types'

export function ProductsPage() {
  const { addItem } = useCart()
  const { show } = useToast()
  const [products, setProducts] = useState<Product[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getProducts().then(
      (p) => !cancelled && setProducts(p),
      (e: Error) => !cancelled && setError(e.message),
    )
    return () => {
      cancelled = true
    }
  }, [])

  if (error) return <p className="p-6 text-red-600">{error}</p>
  if (!products) return <p className="p-6">Cargando…</p>

  return (
    <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onAdd={(p) => {
            addItem(p)
            show(`Agregado: ${p.title}`)
          }} />
      ))}
    </div>
  )
}
