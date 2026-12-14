---
title: "小内存 VPS 上的 Nginx 子路径静态托管实践"
description: "分享在同一域名下把静态博客挂载到 /blog/ 子路径时的 Nginx 关键配置、缓存分层与常见避坑点。"
pubDate: 2026-12-12
category: "运维"
tags: ["Nginx", "Linux", "性能优化"]
---

当一台 2GB 内存的云服务器同时承载个人主页、工具服务与数据容器时，每多开一个常驻后台进程都会挤占宝贵的内存与 Swap 空间。把博客做成纯静态产物交给已有的 Nginx 托管，是最稳妥的选择。

## 为什么优先用 `root` 而不是 `alias`

在配置子路径静态站点时，很多人第一反应会在 `location /blog/` 里写 `alias /var/www/blog/;`。但 Nginx 的 `alias` 与 `try_files` 组合存在历史边界问题，在目录重定向和自定义 404 时容易踩坑。

更干净的做法是把静态目录直接放到 `/var/www/blog`，然后在 `location ^~ /blog/` 中使用 `root /var/www;`：

```nginx
location = /blog {
    return 301 /blog/;
}

location ^~ /blog/_astro/ {
    root /var/www;
    add_header Cache-Control "public, max-age=31536000, immutable";
    try_files $uri =404;
}

location ^~ /blog/ {
    root /var/www;
    index index.html;
    charset utf-8;
    error_page 404 /blog/404.html;
    try_files $uri $uri/ =404;
}
```

## 权限排查：别忘了 Nginx Worker 用户

Debian/Ubuntu 默认的 Nginx worker 运行在 `www-data` 用户下，而 `/root` 目录通常是 `700` 权限。如果把静态站点直接放在 `/root/...` 下，Nginx 访问时会直接返回 `403 Forbidden`。

把静态仓库克隆到 `/var/www/blog`（权限 `755`），再在个人目录建立软链接便于管理，既符合 Linux 文件系统规范，又能保证 Nginx 稳定读取。

## 静态资源分层缓存策略

1. **带内容哈希的构建资源（`/blog/_astro/`）**：文件名每次变更都会变化，可以直接开启一年期 `immutable` 强缓存。
2. **HTML 页面与 `search.json`、`rss.xml`**：使用默认协商缓存（ETag / Last-Modified），确保服务器拉取新文章后读者立即看到更新。

改动 Nginx 配置后，始终坚持「先备份、再 `nginx -t` 校验、最后 `systemctl reload nginx` 平滑重载」的三步习惯，就能保证线上其他服务零中断。
