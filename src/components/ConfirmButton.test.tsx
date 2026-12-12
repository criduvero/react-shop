import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfirmButton } from './ConfirmButton'

describe('ConfirmButton', () => {
  it('pide confirmación antes de ejecutar', async () => {
    const onConfirm = vi.fn()
    render(<ConfirmButton label="Eliminar" onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(onConfirm).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('Cancelar vuelve al botón original sin ejecutar', async () => {
    const onConfirm = vi.fn()
    render(<ConfirmButton label="Eliminar" onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument()
  })
})
