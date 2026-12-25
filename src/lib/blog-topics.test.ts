import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  TOPICS,
  getAllPosts,
  getPostsForLocale,
  getRelatedPosts,
  getTranslationMap,
  type PostFrontmatter,
  type PostSummary,
} from './blog'

function post(slug: string, extra: Partial<PostFrontmatter> = {}): PostSummary {
  return { slug, frontmatter: { title: slug, date: '2026-01-01', lang: 'es', ...extra } }
}

afterEach(() => vi.restoreAllMocks())

describe('translations (spec 011, 4.4)', () => {
  it('accepts only reciprocal pairs in different languages', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const map = getTranslationMap([
      post('a', { translation: 'b' }),
      post('b', { translation: 'a', lang: 'en' }),
      post('missing', { translation: 'nowhere' }),
      post('one-way', { translation: 'a' }),
      post('same-1', { translation: 'same-2' }),
      post('same-2', { translation: 'same-1' }),
    ])
    expect(map).toEqual({ a: 'b', b: 'a' })
    expect(warn).toHaveBeenCalledTimes(4)
  })
})

describe('listing per language (spec 011, 5.2)', () => {
  it('drops only the translated half written in the other language', () => {
    const posts = [
      post('a', { translation: 'b' }),
      post('b', { translation: 'a', lang: 'en' }),
      post('only-en', { lang: 'en' }),
      post('only-es'),
    ]
    expect(getPostsForLocale('es', posts).map((p) => p.slug)).toEqual(['a', 'only-en', 'only-es'])
    expect(getPostsForLocale('en', posts).map((p) => p.slug)).toEqual(['b', 'only-en', 'only-es'])
  })
})

describe('related posts (spec 011, 6.6)', () => {
  it('returns up to two posts with the same topic, never the post itself', () => {
    const posts = ['a', 'b', 'c', 'd'].map((slug) => post(slug, { topic: 'lab' })).concat(post('x', { topic: 'web' }), post('none'))
    expect(getRelatedPosts('a', posts).map((p) => p.slug)).toEqual(['b', 'c'])
    expect(getRelatedPosts('x', posts)).toEqual([])
    expect(getRelatedPosts('none', posts)).toEqual([])
  })
})

describe('real corpus (spec 011, 4.5)', () => {
  const posts = getAllPosts()

  it('has 41 posts and three translated pairs', () => {
    expect(posts).toHaveLength(41)
    expect(Object.keys(getTranslationMap(posts))).toHaveLength(6)
  })

  it.each(['es', 'en'])('lists 38 posts in %s with the counts of the mockup', (lang) => {
    const listed = getPostsForLocale(lang, posts)
    const counts = TOPICS.map((topic) => listed.filter((p) => p.frontmatter.topic === topic).length)
    expect(listed).toHaveLength(38)
    expect(counts).toEqual([3, 9, 5, 21])
  })
})
