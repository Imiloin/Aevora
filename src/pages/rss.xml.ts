import rss from '@astrojs/rss';
import { siteConfig } from '@configs/index';
import type { APIContext } from 'astro';
import { getListedPosts } from '@utils/posts';

export async function GET(context: APIContext) {
  const posts = await getListedPosts();
  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site: context.site!,
    items: posts.map((post) => ({
      ...post.data,
      link: `/blog/${post.id}/`,
    })),
  });
}
