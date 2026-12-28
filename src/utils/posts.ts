import { getCollection } from 'astro:content';

export function getListedPosts() {
  return getCollection('blog', ({ data }) => !data.unlisted);
}

export async function getSortedListedPosts() {
  const posts = await getListedPosts();
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
