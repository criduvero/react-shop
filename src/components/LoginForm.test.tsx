import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './LoginForm'

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Usuario'), 'emilys')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'emilyspass')
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
}

describe('LoginForm', () => {
  it('envía usuario y contraseña', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<LoginForm onSubmit={onSubmit} />)
    await fillAndSubmit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('emilys', 'emilyspass'))
  })

  it('muestra error si el login falla', async () => {
    render(<LoginForm onSubmit={vi.fn().mockRejectedValue(new Error('Invalid credentials'))} />)
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials')
  })

  it('deshabilita el botón mientras carga', async () => {
    render(<LoginForm onSubmit={() => new Promise(() => {})} />)
    await fillAndSubmit()
    expect(screen.getByRole('button', { name: 'Ingresando…' })).toBeDisabled()
  })
})
