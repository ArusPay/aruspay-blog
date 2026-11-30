import { getCollection, type CollectionEntry } from 'astro:content';
import { BLOG_ENV, isVisible, pairPosts, type Lang } from './posts';

export async function getVisiblePosts(): Promise<CollectionEntry<'posts'>[]> {
  const all = await getCollection('posts', (p) => isVisible(p.data.draft, BLOG_ENV));
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Every tag used by these posts, most-used first (ties keep first-seen order). */
export function tagsByCount(posts: { data: { tags: string[] } }[]): string[] {
  const count = new Map<string, number>();
  for (const p of posts) for (const tag of p.data.tags) count.set(tag, (count.get(tag) ?? 0) + 1);
  return [...count.keys()].sort((a, b) => count.get(b)! - count.get(a)!);
}

export async function getPairs(): Promise<Map<string, Record<Lang, CollectionEntry<'posts'>>>> {
  return pairPosts(await getVisiblePosts());
}
