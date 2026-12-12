export const API_URL = 'https://dummyjson.com'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, init)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(body?.message ?? `Error ${res.status}`, res.status)
  return body as T
}
