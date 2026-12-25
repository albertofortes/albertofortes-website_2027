import { describe, it, expect } from 'vitest'
import { TOPICS, getPostsForLocale } from './blog'
import { POSTS_PER_PAGE, filterPosts } from './post-filter'

describe('filterPosts (spec 011, 5.4, 5.5)', () => {
  const posts = getPostsForLocale('es')

  it('shows the 12 most recent posts first', () => {
    const { visible, hasMore } = filterPosts(posts, 'all', POSTS_PER_PAGE)
    expect([...visible]).toEqual(posts.slice(0, 12).map((post) => post.slug))
    expect(hasMore).toBe(true)
  })

  it('reaches every post after pressing "more" enough times', () => {
    const { visible, hasMore } = filterPosts(posts, 'all', POSTS_PER_PAGE * 4)
    expect(visible.size).toBe(posts.length)
    expect(hasMore).toBe(false)
  })

  it.each(TOPICS)('only shows posts about %s', (topic) => {
    const { visible } = filterPosts(posts, topic, posts.length)
    const topics = posts.filter((post) => visible.has(post.slug)).map((post) => post.frontmatter.topic)
    expect(new Set(topics)).toEqual(new Set([topic]))
  })

  it('has no more posts when the limit matches exactly', () => {
    expect(filterPosts(posts.slice(0, 12), 'all', 12).hasMore).toBe(false)
  })
})
