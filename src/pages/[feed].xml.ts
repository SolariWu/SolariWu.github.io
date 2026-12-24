import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { allPosts } from '../lib/all-posts.ts';
import { site } from '../site.ts';

// The feed is at /rss.xml. Without posts there is no feed, and that is why the name is not fixed.
export async function getStaticPaths() {
  return (await allPosts()).length > 0 ? [{ params: { feed: 'rss' } }] : [];
}

export async function GET(context: APIContext) {
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    items: (await allPosts()).map(({ id, data }) => ({
      title: data.title,
      description: data.summary,
      link: `/writing/${id}/`,
      pubDate: data.date,
    })),
  });
}
