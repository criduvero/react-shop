import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { ToastProvider, useToast } from './ToastContext'

function Probe() {
  const { show } = useToast()
  return <button onClick={() => show('Hola')}>mostrar</button>
}

const renderProbe = () => render(<ToastProvider><Probe /></ToastProvider>)

describe('ToastProvider', () => {
  afterEach(() => vi.useRealTimers())

  it('muestra el mensaje y lo oculta solo a los 3 segundos', () => {
    vi.useFakeTimers()
    renderProbe()
    fireEvent.click(screen.getByText('mostrar'))
    expect(screen.getByRole('status')).toHaveTextContent('Hola')
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.queryByText('Hola')).not.toBeInTheDocument()
  })

  it('un toast nuevo no reinicia el temporizador de los anteriores', () => {
    vi.useFakeTimers()
    renderProbe()
    fireEvent.click(screen.getByText('mostrar'))
    act(() => vi.advanceTimersByTime(2000))
    fireEvent.click(screen.getByText('mostrar'))
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getAllByText('Hola')).toHaveLength(1)
  })

  it('apila varios mensajes', () => {
    renderProbe()
    fireEvent.click(screen.getByText('mostrar'))
    fireEvent.click(screen.getByText('mostrar'))
    expect(screen.getAllByText('Hola')).toHaveLength(2)
  })

  it('useToast fuera del provider lanza error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow('useToast debe usarse dentro de ToastProvider')
  })
})
