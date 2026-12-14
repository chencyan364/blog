import fs from 'node:fs';
import path from 'node:path';

const rawTitle = process.argv.slice(2).join(' ').trim();
if (!rawTitle) {
  console.error('用法: npm run new:post -- "你的文章标题" [可选英文slug]');
  process.exit(1);
}

const now = new Date();
const yyyy = now.getFullYear();
const mm = String(now.getMonth() + 1).padStart(2, '0');
const dd = String(now.getDate()).padStart(2, '0');
const dateStr = `${yyyy}-${mm}-${dd}`;

const slugBase = rawTitle
  .toLowerCase()
  .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
  .replace(/^-+|-+$/g, '');

const fileSlug = /^[a-z0-9-]+$/.test(slugBase) && slugBase.length > 0
  ? slugBase
  : `post-${dateStr}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;

const postsDir = path.resolve('src/content/posts');
fs.mkdirSync(postsDir, { recursive: true });
const targetPath = path.join(postsDir, `${fileSlug}.md`);

if (fs.existsSync(targetPath)) {
  console.error(`文件已存在: ${targetPath}`);
  process.exit(1);
}

const template = `---
title: "${rawTitle.replaceAll('"', '\\"')}"
description: "在这里补充文章摘要。"
pubDate: ${dateStr}
category: "随笔"
tags: ["随笔"]
pinned: false
draft: false
---

在这里开始正文写作。
`;

fs.writeFileSync(targetPath, template, 'utf8');
console.log(`已创建新文章: ${targetPath}`);
