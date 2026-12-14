---
title: "你好，Cyanworld：从零搭建零内存占用的静态博客"
description: "记录在 cyanworld.me/blog 上线个人静态博客的架构取舍：本地与 CI 预构建，服务器只拉取纯静态文件并由现有 Nginx 直接托管。"
pubDate: 2026-12-14
category: "工程"
tags: ["Astro", "Nginx", "静态博客"]
pinned: true
---

终于把个人博客落到了 `cyanworld.me/blog/`。

在动手之前，最核心的约束其实很明确：**小内存服务器已经有多个常驻服务在运行，博客不应该再引入数据库、PHP/Node 后端进程，也不应该在服务器上执行重型前端编译。**

## 为什么选择 Astro + 纯静态分发

相比动态博客系统，静态站点生成器（SSG）在个人博客场景下几乎具备压倒性的维护优势：

| 方案维度 | 动态博客（WordPress / Ghost） | 纯静态博客（Astro SSG + Nginx） |
| :--- | :--- | :--- |
| 服务器常驻内存 | 300MB – 1GB+（应用 + 数据库） | **0 MB 额外常驻进程**（复用现有 Nginx） |
| 响应延迟 | 需要动态查询与模板渲染 | 磁盘/页缓存直出静态 HTML |
| 备份与迁移 | 需导出数据库与上传目录 | 全量 Markdown 就在 Git 仓库里 |
| 安全攻击面 | 登录后台、插件、SQL 注入风险 | 纯静态只读文件，攻击面极小 |

## 架构与发布流

整套发布链路被刻意保持得极简，只由两个 Git 分支组成：

1. **`main` 分支**：存放 Astro 源码、样式与 `src/content/posts/` 下的全部 Markdown 文章。
2. **`deploy` 分支**：仅保存编译完成后的纯静态文件（HTML、CSS、JS、RSS、Sitemap 与静态搜索索引）。

平时写作完成后，推送到 `main` 分支即可由 GitHub Actions 自动编译并刷新 `deploy` 分支；也可以在本地直接执行发布脚本完成构建和推送。服务器端只需跟踪 `deploy` 分支并执行一次 `git pull`，不需要安装任何 `node_modules`。

```bash
# 服务器端拉取最新静态页面（零编译、零重启）
update-blog
# 等价于：git -C /var/www/blog fetch origin deploy && git -C /var/www/blog reset --hard origin/deploy
```

## 细节体验上的克制与坚持

虽然是纯静态站点，阅读体验并没有打折：

- **自适应深浅色主题**：默认跟随系统偏好，头部提供两态切换，并通过 `<head>` 内联脚本避免刷新闪烁。
- **原生全站搜索**：构建期生成轻量 `search.json`，按 `/` 或 `Ctrl + K` 即可毫秒级检索标题、标签与正文。
- **零外链字体阻塞**：使用本地高质量中英文系统字体栈，搭配平衡标题换行与阅读进度条，让首屏保持轻快。

> 好的写作工具应当退到内容背后。希望这里成为长期沉淀思考与项目笔记的地方。
