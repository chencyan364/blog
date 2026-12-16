export const SITE = {
  title: 'Cyanworld Journal',
  legacyTitle: 'Cyanworld Blog',
  subtitle: '青境随笔',
  description: '记录技术实践、数字工具、咖啡生活与日常思考的独立数字刊物与空间画布。',
  heroDescription:
    '记录技术实践、数字工具、咖啡生活与日常思考的独立静态刊物。专注清晰排版、原生交互与安静的阅读节奏，每一篇随笔亦可作为有声播客收听。',
  footerTagline: '记录技术实践、数字工具、咖啡生活与日常思考。',
  author: 'Chen',
  volume: 'VOL. 04',
  siteUrl: 'https://cyanworld.me',
  basePath: '/blog',
  locale: 'zh-CN',
  nav: [
    { id: 'home', label: '文章', href: '/' },
    { id: 'archive', label: '归档', href: '/archive/' },
    { id: 'tags', label: '标签', href: '/tags/' },
    { id: 'canvas', label: '空间画布', href: '/canvas/' },
    { id: 'about', label: '关于', href: '/about/' },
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
