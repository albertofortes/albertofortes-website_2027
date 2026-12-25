import { describe, it, expect } from 'vitest'
import { alternatePath } from './alternate-path'

describe('alternatePath (spec 011, 6.8)', () => {
  const translations = { hola: 'hello', hello: 'hola' }

  it('leads to the translation of a post', () => {
    expect(alternatePath('/blog/hola', 'es', translations)).toEqual({ href: '/en/blog/hello', reload: true })
    expect(alternatePath('/en/blog/hello', 'en', translations)).toEqual({ href: '/es/blog/hola', reload: true })
  })

  it('keeps the same post when it has no translation', () => {
    expect(alternatePath('/es/blog/otro', 'es', translations)).toEqual({ href: '/en/blog/otro', reload: true })
    expect(alternatePath('/blog/constructor', 'es', translations).href).toBe('/en/blog/constructor')
  })

  it('switches other pages in place', () => {
    expect(alternatePath('/', 'es', translations)).toEqual({ href: '/en', reload: false })
    expect(alternatePath('/en', 'en', translations)).toEqual({ href: '/es', reload: false })
    expect(alternatePath('/blog/tag/kiro', 'es', translations)).toEqual({ href: '/en/blog/tag/kiro', reload: false })
  })

  it('reloads projects, keeping the slug (spec 012, 2.6)', () => {
    expect(alternatePath('/projects/x', 'es', translations)).toEqual({ href: '/en/projects/x', reload: true })
  })
})
