import type { Product } from '../types'
import { request } from './client'

export const getProducts = async (): Promise<Product[]> =>
  (await request<{ products: Product[] }>('/products?limit=30')).products

export const getProduct = (id: number): Promise<Product> => request<Product>(`/products/${id}`)
