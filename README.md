# Cyanworld Blog

部署在 `https://cyanworld.me/blog/` 的个人静态博客。

## 架构特点

- **纯静态生成（Astro SSG）**：本地或 GitHub Actions 构建输出纯 HTML/CSS/JS，不在服务器跑 Node 常驻进程或数据库，也不在服务器执行前端编译。
- **双分支零编译分发**：
  - `main` 分支：存放完整 Astro 源码与 `src/content/posts/` 下的 Markdown 文章。
  - `deploy` 分支：仅保存编译好的纯静态文件。
- **现有 Nginx 直接托管**：服务器通过 `git clone --branch deploy --single-branch` 拉取到 `/var/www/blog`（并软链至 `/root/czh/blog`），由 `/etc/nginx/snippets/cyanworld-routes.conf` 提供 `/blog` 与 `/blog/` 访问。

## 常用本地命令

```bash
# 本地开发预览（http://localhost:4321/blog/）
npm run dev

# 创建一篇新文章
npm run new:post -- "你的文章标题"

# 静态类型检查与构建
npm run check
npm run build

# 本地构建并直接更新远端 deploy 静态分支
npm run publish:deploy
```

## 服务器端更新

每次推送 `main`（等待 GitHub Actions 自动刷新 `deploy` 分支）或在本地运行 `npm run publish:deploy` 后，在服务器执行：

```bash
ssh chen "update-blog"
```

等价于：

```bash
git -C /var/www/blog fetch origin deploy && git -C /var/www/blog reset --hard origin/deploy
```
