import { formatDate, getPostUrl, getPublishedPosts, stripMarkdownForSearch } from '../utils/posts';

export async function GET() {
  const posts = await getPublishedPosts();

  const payload = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    url: getPostUrl(post.id),
    date: formatDate(post.data.pubDate),
    category: post.data.category,
    tags: post.data.tags,
    content: stripMarkdownForSearch(post.body),
  }));

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
