import { getCollection, type CollectionEntry } from 'astro:content';
import { withBase } from '../config/site';

export type PostEntry = CollectionEntry<'posts'>;

export interface PostMeta {
  wordCount: number;
  readingMinutes: number;
  audioDuration: string;
}

export interface PostCover {
  src?: string;
  caption?: string;
}

const SLUG_COVER_MAP: Record<string, { file: string; caption: string }> = {
  'chiang-mai-trip-with-grok-bot': {
    file: '/images/journal/hero-chiangmai.jpg',
    caption: 'Fig. 1 — 清迈咖啡馆与随行笔记本，记录旅途中的单对话工作流。',
  },
};

const CATEGORY_COVER_MAP: Record<string, string> = {
  咖啡: '/images/journal/cover-coffee.jpg',
  工具: '/images/journal/cover-workspace.jpg',
  技术: '/images/journal/cover-architecture.jpg',
  随笔: '/images/journal/hero-chiangmai.jpg',
  生活: '/images/journal/cover-coffee.jpg',
  思考: '/images/journal/cover-architecture.jpg',
};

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

function toPlainText(markdownBody: string = ''): string {
  return markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 统计中英混排字数、预计阅读分钟数与有声朗读时长。
 */
export function getPostMeta(markdownBody: string = ''): PostMeta {
  const plain = toPlainText(markdownBody);
  const cjkChars = (plain.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  const latinWords = (plain.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;

  const wordCount = cjkChars + latinWords;
  const readingMinutes = Math.max(1, Math.ceil(cjkChars / 350 + latinWords / 200));

  const totalSeconds = Math.max(60, Math.round((cjkChars / 260 + latinWords / 155) * 60));
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');

  return {
    wordCount,
    readingMinutes,
    audioDuration: `${mins}:${secs}`,
  };
}

/**
 * 格式化日期为 YYYY-MM-DD。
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

export function formatSeasonLabel(date?: Date): string {
  const target = date ?? new Date();
  const year = target.getFullYear();
  const month = target.getMonth() + 1;
  let season = '冬';
  if (month >= 3 && month <= 5) season = '春';
  else if (month >= 6 && month <= 8) season = '夏';
  else if (month >= 9 && month <= 11) season = '秋';
  return `${year} ${season}`;
}

export function getIssueNumber(index: number, total: number): string {
  const num = Math.max(1, total - index);
  return `NO. ${String(num).padStart(2, '0')}`;
}

function resolveCoverSrc(raw: string): string {
  if (/^(https?:)?\/\//.test(raw) || raw.startsWith('data:') || raw.startsWith('/blog/')) {
    return raw;
  }
  return withBase(raw);
}

export function getPostCover(post: PostEntry, options?: { isLead?: boolean }): PostCover {
  if (post.data.coverImage) {
    return {
      src: resolveCoverSrc(post.data.coverImage),
      caption: post.data.coverCaption,
    };
  }
  const slugMatch = SLUG_COVER_MAP[post.id];
  if (slugMatch) {
    return {
      src: withBase(slugMatch.file),
      caption: post.data.coverCaption ?? slugMatch.caption,
    };
  }
  const categoryFile = CATEGORY_COVER_MAP[post.data.category];
  if (categoryFile) {
    return {
      src: withBase(categoryFile),
      caption: post.data.coverCaption,
    };
  }
  if (options?.isLead) {
    return {
      src: withBase('/images/journal/hero-chiangmai.jpg'),
      caption: post.data.coverCaption,
    };
  }
  return { caption: post.data.coverCaption };
}

export function getPostUrl(id: string): string {
  return withBase(`/posts/${id}/`);
}

export function getTagUrl(tag: string): string {
  return withBase(`/tags/${encodeURIComponent(tag)}/`);
}

export function getCategoryUrl(category: string): string {
  return withBase(`/tags/?category=${encodeURIComponent(category)}`);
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

export interface CategorySummary {
  category: string;
  count: number;
}

export function collectCategories(posts: PostEntry[]): CategorySummary[] {
  const map = new Map<string, number>();
  for (const post of posts) {
    map.set(post.data.category, (map.get(post.data.category) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category, 'zh-CN'));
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
  return toPlainText(markdownBody).slice(0, 1200);
}
