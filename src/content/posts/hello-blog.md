---
title: "Hello Blog"
description: "这是从 /Users/Zhuanz/obsidian/blog 一键同步到 ssh chen 的测试文章。"
pubDate: 2026-12-14
category: "随笔"
tags: ["随笔", "测试"]
draft: false
---

# Hello Blog

这是一篇用于验证 **Obsidian (`/Users/Zhuanz/obsidian/blog`) → ssh chen** 自动发布流程的测试文章。

## 使用说明

1. 以后所有想公开发布的文章，直接放到 `/Users/Zhuanz/obsidian/blog` 目录下即可。
2. 如果暂时还在写、不想发出去，可以在顶部属性里把 `draft` 设为 `true`（草稿会被自动跳过，不会传上服务器）。
3. 直接在 Obsidian 里粘贴图片（如 `![[xxx.png]]`）也会被发布脚本自动打包并同步到服务器的 `assets/` 目录，同时自动转换为标准 Markdown 图片路径。
