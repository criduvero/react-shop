import { useState } from 'react'

export function ConfirmButton({ label, onConfirm, className }: { label: string; onConfirm(): void; className?: string }) {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return <button className={className} onClick={() => setConfirming(true)}>{label}</button>
  }
  return (
    <span className="flex gap-2">
      <button className="text-red-600 hover:underline" onClick={onConfirm}>Confirmar</button>
      <button className="text-zinc-600 hover:underline" onClick={() => setConfirming(false)}>Cancelar</button>
    </span>
  )
}
