import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const read = (rel) => fs.readFileSync(path.join(distDir, rel), 'utf8');

const rss = read('rss.xml');
const sitemapIndex = read('sitemap-index.xml');
const search = JSON.parse(read('search.json'));
const home = read('index.html');
const about = read('about/index.html');
const post = read('posts/hello-cyanworld/index.html');
const notFound = read('404.html');

const checks = {
  rssChannelLink: rss.includes('<link>https://cyanworld.me/blog/</link>'),
  rssItemLink: rss.includes('<link>https://cyanworld.me/blog/posts/hello-cyanworld/</link>'),
  rssUtf8Ok: rss.includes('青境随笔') && rss.includes('你好，Cyanworld'),
  sitemapHasBlogPrefix: sitemapIndex.includes('https://cyanworld.me/blog/sitemap-0.xml'),
  searchCount: Array.isArray(search) && search.length >= 1,
  searchUrlsValid: search.every((x) => x.url.startsWith('/blog/posts/') && x.url.endsWith('/')),
  homeCanonical: home.includes('href="https://cyanworld.me/blog/"'),
  homeCssBase: /href="\/blog\/_astro\/[^"]+\.css"/.test(home),
  homeJsBase: /src="\/blog\/_astro\/[^"]+\.js"/.test(home),
  homeFaviconBase: home.includes('href="/blog/favicon.svg"'),
  postCanonical: post.includes('href="https://cyanworld.me/blog/posts/hello-cyanworld/"'),
  postShikiDark: post.includes('--shiki-dark'),
  postReadingBar: post.includes('id="reading-progress"'),
  dialogClosedby: home.includes('closedby="any"'),
  colorSchemeMeta: home.includes('name="color-scheme" content="light dark"'),
  custom404BackHome: notFound.includes('href="/blog/"'),
  blogOnlyNoExternalSiteLinks: !/(resume-v2|coffee-map|fixlife)/.test(home + about),
};

console.log(JSON.stringify(checks, null, 2));

const failed = Object.entries(checks).filter(([, ok]) => !ok);
if (failed.length > 0) {
  console.error('静态产物校验未通过:', failed.map(([k]) => k).join(', '));
  process.exit(1);
}

console.log(`全部 ${Object.keys(checks).length} 项静态构建断言通过！`);
