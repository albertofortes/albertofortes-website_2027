import type { PostSummary, Topic } from './blog'

export const POSTS_PER_PAGE = 12

export type TopicFilter = Topic | 'all'

/** Slugs visible for a topic and a limit, and whether more can be shown. */
export function filterPosts(posts: PostSummary[], topic: TopicFilter, limit: number) {
  const matching = posts.filter((post) => topic === 'all' || post.frontmatter.topic === topic)
  return {
    visible: new Set(matching.slice(0, limit).map((post) => post.slug)),
    hasMore: matching.length > limit,
  }
}
