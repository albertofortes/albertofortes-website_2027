import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { truncate } from './truncate'

describe('truncate', () => {
  it('cuts at a word boundary', () => {
    expect(truncate('uno dos tres', 9)).toBe('uno dos…')
    expect(truncate('uno dos', 9)).toBe('uno dos')
  })

  it('never exceeds the limit', () => {
    fc.assert(fc.property(fc.string(), fc.integer({ min: 1, max: 50 }), (text, max) => {
      expect(truncate(text, max).length).toBeLessThanOrEqual(max)
    }))
  })
})
