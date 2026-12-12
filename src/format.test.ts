import { describe, it, expect } from 'vitest'
import { formatPrice } from './format'

describe('formatPrice', () => {
  it('formatea en USD con dos decimales', () => {
    expect(formatPrice(549)).toBe('$549.00')
    expect(formatPrice(9.99)).toBe('$9.99')
  })
})
