import { describe, it, expect, vi } from 'vitest'
import { request } from './client'
import { login, getMe } from './auth'
import { getProducts } from './products'

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fn)
  return fn
}

describe('api', () => {
  it('request devuelve el JSON si la respuesta es ok', async () => {
    const f = mockFetch(200, { a: 1 })
    await expect(request('/x')).resolves.toEqual({ a: 1 })
    expect(f).toHaveBeenCalledWith('https://dummyjson.com/x', undefined)
  })

  it('request lanza el message de la API si no es ok', async () => {
    mockFetch(400, { message: 'Invalid credentials' })
    await expect(request('/x')).rejects.toThrow('Invalid credentials')
  })

  it('request expone el status HTTP en el error', async () => {
    mockFetch(401, { message: 'Invalid/Expired Token!' })
    await expect(request('/x')).rejects.toMatchObject({ status: 401 })
  })

  it('request lanza Error <status> si no hay message', async () => {
    mockFetch(404, {})
    await expect(request('/x')).rejects.toThrow('Error 404')
  })

  it('login envía credenciales y mapea accessToken', async () => {
    const f = mockFetch(200, { id: 1, username: 'emilys', firstName: 'Emily', accessToken: 'tok' })
    const res = await login('emilys', 'emilyspass')
    expect(res.token).toBe('tok')
    expect(res.user.firstName).toBe('Emily')
    const init = f.mock.calls[0][1] as RequestInit
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual({ username: 'emilys', password: 'emilyspass' })
  })

  it('getMe manda el Bearer token', async () => {
    const f = mockFetch(200, { id: 1, firstName: 'Emily' })
    await getMe('tok')
    const init = f.mock.calls[0][1] as RequestInit
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer tok')
  })

  it('getProducts devuelve el array products', async () => {
    const f = mockFetch(200, { products: [{ id: 1 }] })
    await expect(getProducts()).resolves.toEqual([{ id: 1 }])
    expect(f.mock.calls[0][0]).toMatch(/\/products\?limit=30$/)
  })
})
