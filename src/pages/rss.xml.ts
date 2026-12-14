import rss from '@astrojs/rss';
import { SITE, toAbsoluteUrl } from '../config/site';
import { getPostUrl, getPublishedPosts } from '../utils/posts';

export async function GET() {
  const posts = await getPublishedPosts();
  return rss({
    title: `${SITE.title} · ${SITE.subtitle}`,
    description: SITE.description,
    site: toAbsoluteUrl('/'),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: getPostUrl(post.id),
      categories: [post.data.category, ...post.data.tags],
    })),
    customData: `<language>${SITE.locale}</language>`,
  });
}
