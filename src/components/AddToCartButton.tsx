import { useEffect, useState } from 'react'
import type { Product } from '../types'

export function AddToCartButton({ product, onAdd }: { product: Product; onAdd(product: Product): void }) {
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(false), 1500)
    return () => clearTimeout(t)
  }, [added])

  return (
    <div className="mt-auto flex flex-col gap-1">
      <button
        onClick={() => {
          onAdd(product)
          setAdded(true)
        }}
        className="rounded bg-blue-600 px-3 py-2 text-white"
      >
        Agregar al carrito
      </button>
      <p role="status" className="h-4 text-center text-xs text-green-700">
        {added && 'Agregado al carrito'}
      </p>
    </div>
  )
}
