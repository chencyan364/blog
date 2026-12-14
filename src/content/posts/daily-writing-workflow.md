---
title: "日常写作指南：从新建 Markdown 到发布上线"
description: "一份给自己备查的写作工作流文档，包含 Frontmatter 字段说明、本地预览命令以及同步到服务器的完整步骤。"
pubDate: 2026-12-10
category: "指南"
tags: ["工作流", "Markdown", "Astro"]
---

写博客最怕流程繁琐。为了让发一篇新文章的阻力降到最低，这套仓库内置了新建文章脚本和自动构建流程。

## 第一步：创建新文章

在项目根目录执行以下命令，即可在 `src/content/posts/` 自动生成带标准 Frontmatter 的 Markdown 文件：

```bash
npm run new:post -- "你的文章标题"
```

也可以直接手动新建一个 `.md` 文件，顶部元数据格式如下：

```yaml
---
title: "文章标题"
description: "一两句话概括文章核心内容，会展示在首页列表和搜索结果中。"
pubDate: 2026-12-14
updatedDate: 2026-12-15 # 可选
category: "随笔"         # 分类，默认“随笔”
tags: ["工具", "思考"]    # 标签数组
pinned: false           # 是否首页置顶
draft: false            # 设为 true 时不会参与构建发布
---
```

## 第二步：本地预览与静态校验

在推送前，可以通过开发服务器实时预览排版效果，或运行完整静态检查：

```bash
# 本地实时预览（默认访问 http://localhost:4321/blog/）
npm run dev

# 类型检查与全站静态构建
npm run check
npm run build
```

## 第三步：发布到线上

有两种等价的发布方式，按场景自由选用：

### 方式一：本地一键构建并推送静态分支（最快）

```bash
git add .
git commit -m "docs: 新增文章"
git push origin main
npm run publish:deploy
```

### 方式二：只推送源码，交给 GitHub Actions 自动构建

只要把新的 `.md` 文件提交并 `git push origin main`，仓库里的 Actions 工作流会自动运行 `npm run build` 并把产物同步到 `deploy` 分支。

最后在服务器上执行一次拉取即可完成上线：

```bash
ssh chen "update-blog"
```

> 整条链路不涉及数据库迁移，也不需要重启 Nginx。如果某次内容有误，直接 `git revert` 就能回滚到任意历史版本。
