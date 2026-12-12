export const API_URL = 'https://dummyjson.com'

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body?.message ?? `Error ${res.status}`)
  return body as T
}
