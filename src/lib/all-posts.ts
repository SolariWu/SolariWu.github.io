import { getCollection, type CollectionEntry } from 'astro:content';
import { newestFirst } from './posts.ts';

export type Post = CollectionEntry<'writing'>;

export async function allPosts(): Promise<Post[]> {
  return newestFirst(await getCollection('writing'));
}
