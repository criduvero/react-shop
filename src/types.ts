export interface Product {
  id: number
  title: string
  description: string
  price: number
  thumbnail: string
  images: string[]
}

export interface User {
  id: number
  username: string
  firstName: string
  lastName: string
  email: string
  image: string
}

export type CartItem = Pick<Product, 'id' | 'title' | 'price' | 'thumbnail'> & {
  quantity: number
}
