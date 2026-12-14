export const SITE = {
  title: 'Cyanworld Blog',
  subtitle: '青境随笔',
  description: '记录技术实践、数字工具、咖啡生活与日常思考的个人静态博客。',
  author: 'Chen',
  siteUrl: 'https://cyanworld.me',
  basePath: '/blog',
  locale: 'zh-CN',
  nav: [
    { label: '文章', href: '/' },
    { label: '归档', href: '/archive/' },
    { label: '标签', href: '/tags/' },
    { label: '画布', href: '/canvas/' },
    { label: '关于', href: '/about/' },
  ],
} as const;

/**
 * 为站内路径拼接基础前缀 /blog，自动规避双斜杠。
 */
export function withBase(path: string): string {
  const base = SITE.basePath.replace(/\/+$/, '');
  if (!path || path === '/') {
    return `${base}/`;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

/**
 * 拼接完整规范 URL（含域名与 /blog 前缀）。
 */
export function toAbsoluteUrl(path: string): string {
  return new URL(withBase(path), SITE.siteUrl).toString();
}
