import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const read = (rel) => fs.readFileSync(path.join(distDir, rel), 'utf8');

const rss = read('rss.xml');
const sitemapIndex = read('sitemap-index.xml');
const search = JSON.parse(read('search.json'));
const home = read('index.html');
const about = read('about/index.html');
const archive = read('archive/index.html');
const tagsIndex = read('tags/index.html');
const canvasPage = read('canvas/index.html');
const notFound = read('404.html');

const checks = {
  rssChannelLink: rss.includes('<link>https://cyanworld.me/blog/</link>'),
  rssUtf8Ok: rss.includes('青境随笔'),
  sitemapHasBlogPrefix: sitemapIndex.includes('https://cyanworld.me/blog/sitemap-0.xml'),
  searchIsArray: Array.isArray(search),
  searchUrlsValid: search.every((x) => x.url.startsWith('/blog/posts/') && x.url.endsWith('/')),
  homeCanonical: home.includes('href="https://cyanworld.me/blog/"'),
  homeCssBase: /href="\/blog\/_astro\/[^"]+\.css"/.test(home),
  homeJsBase: /src="\/blog\/_astro\/[^"]+\.js"/.test(home),
  homeFaviconBase: home.includes('href="/blog/favicon.svg"'),
  archiveRendered: archive.includes('文章归档'),
  tagsRendered: tagsIndex.includes('全部标签'),
  dialogClosedby: home.includes('closedby="any"'),
  colorSchemeMeta: home.includes('name="color-scheme" content="light dark"'),
  custom404BackHome: notFound.includes('href="/blog/"'),
  blogOnlyNoExternalSiteLinks: !/(resume-v2|coffee-map|fixlife)/.test(home + about),
  canvasPageDrawable: canvasPage.includes('content="drawable"') && canvasPage.includes('drawElementImage'),
};

// 当存在已发布文章时，附加校验第一篇文章详情页与 RSS 条目
if (search.length > 0) {
  const firstSlug = search[0].url.replace(/^\/blog\/posts\//, '').replace(/\/$/, '');
  const firstPostHtml = read(path.join('posts', firstSlug, 'index.html'));
  checks.firstPostCanonical = firstPostHtml.includes(`href="https://cyanworld.me/blog/posts/${firstSlug}/"`);
  checks.firstPostReadingBar = firstPostHtml.includes('id="reading-progress"');
  checks.rssFirstItemLink = rss.includes(`<link>https://cyanworld.me/blog/posts/${firstSlug}/</link>`);
}

console.log(JSON.stringify(checks, null, 2));

const failed = Object.entries(checks).filter(([, ok]) => !ok);
if (failed.length > 0) {
  console.error('静态产物校验未通过:', failed.map(([k]) => k).join(', '));
  process.exit(1);
}

console.log(`全部 ${Object.keys(checks).length} 项静态构建断言通过！`);
