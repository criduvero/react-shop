import { Check, X, type LucideIcon } from 'lucide-react'
import { useState } from 'react'

type Props = { label: string; icon?: LucideIcon; iconOnly?: boolean; onConfirm(): void; className?: string }

export function ConfirmButton({ label, icon: Icon, iconOnly, onConfirm, className }: Props) {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <button
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? label : undefined}
        className={`inline-flex items-center justify-center gap-2 ${className ?? ''}`}
        onClick={() => setConfirming(true)}
      >
        {Icon && <Icon size={16} />} {!iconOnly && label}
      </button>
    )
  }
  return (
    <span className="inline-flex items-center gap-1">
      <button className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-red-600 hover:bg-red-50" onClick={onConfirm}>
        <Check size={16} /> Confirmar
      </button>
      <button className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-zinc-600 hover:bg-zinc-100" onClick={() => setConfirming(false)}>
        <X size={16} /> Cancelar
      </button>
    </span>
  )
}
