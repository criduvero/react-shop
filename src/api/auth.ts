import type { User } from '../types'
import { request } from './client'

const toUser = ({ id, username, firstName, lastName, email, image }: User): User => ({
  id, username, firstName, lastName, email, image,
})

export async function login(username: string, password: string): Promise<{ user: User; token: string }> {
  const data = await request<User & { accessToken: string }>('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  return { user: toUser(data), token: data.accessToken }
}

export async function getMe(token: string): Promise<User> {
  return toUser(await request<User>('/auth/me', { headers: { Authorization: `Bearer ${token}` } }))
}
