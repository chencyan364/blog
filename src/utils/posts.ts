import { getCollection, type CollectionEntry } from 'astro:content';
import { withBase } from '../config/site';

export type PostEntry = CollectionEntry<'posts'>;

export interface PostMeta {
  wordCount: number;
  readingMinutes: number;
}

/**
 * 获取已发布的全部文章（按置顶优先、发布时间倒序排列）。
 */
export async function getPublishedPosts(options?: { includePinnedSort?: boolean }): Promise<PostEntry[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const sortPinned = options?.includePinnedSort ?? false;

  return posts.sort((a, b) => {
    if (sortPinned && a.data.pinned !== b.data.pinned) {
      return a.data.pinned ? -1 : 1;
    }
    return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
  });
}

/**
 * 统计中英混排字数与预计阅读分钟数（中文约 350 字/分钟，英文约 200 词/分钟）。
 */
export function getPostMeta(markdownBody: string = ''): PostMeta {
  const plain = markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const cjkChars = (plain.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  const latinWords = (plain.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;

  const wordCount = cjkChars + latinWords;
  const readingMinutes = Math.max(1, Math.ceil(cjkChars / 350 + latinWords / 200));

  return { wordCount, readingMinutes };
}

/**
 * 格式化中文日期（YYYY年MM月DD日）。
 */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${m}-${d}`;
}

export function getPostUrl(id: string): string {
  return withBase(`/posts/${id}/`);
}

export function getTagUrl(tag: string): string {
  return withBase(`/tags/${encodeURIComponent(tag)}/`);
}

export interface TagSummary {
  tag: string;
  count: number;
}

export function collectTags(posts: PostEntry[]): TagSummary[] {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

export interface YearArchive {
  year: number;
  posts: PostEntry[];
}

export function groupPostsByYear(posts: PostEntry[]): YearArchive[] {
  const map = new Map<number, PostEntry[]>();
  for (const post of posts) {
    const year = post.data.pubDate.getFullYear();
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, posts: items }));
}

export function stripMarkdownForSearch(markdownBody: string = ''): string {
  return markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}
