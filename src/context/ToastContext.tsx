import { CircleCheck } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

type Toast = { id: number; message: string }

const TOAST_MS = 3000
const ToastContext = createContext<{ show(message: string): void } | null>(null)

function ToastItem({ id, message, onDone }: { id: number; message: string; onDone(id: number): void }) {
  useEffect(() => {
    const t = setTimeout(() => onDone(id), TOAST_MS)
    return () => clearTimeout(t)
  }, [id, onDone])

  return (
    <p role="status" className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-3 text-sm text-white shadow-lg">
      <CircleCheck size={18} className="text-brand-light" /> {message}
    </p>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)

  const show = useCallback((message: string) => {
    setToasts((list) => [...list, { id: nextId.current++, message }])
  }, [])
  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} id={t.id} message={t.message} onDone={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider')
  return ctx
}
