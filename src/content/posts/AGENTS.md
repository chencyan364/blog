---
title: "AGENTS"
description: "博客写作与发布规范"
pubDate: 2026-12-16
category: "随笔"
tags: []
draft: false
---

博客写作与发布规范

本目录（`/Users/Zhuanz/obsidian/blog`）是个人博客 **Cyanworld Blog / 青境随笔**（`https://cyanworld.me/blog/`）的 Obsidian 源文件目录，通过 `.scripts/publish-blog.py` 同步到 Astro 仓库并部署上线。

凡是在本目录下**新建文章、改写草稿或将笔记整理为可发布文章**，必须严格遵循以下标准（以 `hello-blog.md` 为基准，并完全兼容 `publish-blog.py` 与 Astro `src/content.config.ts` 校验规则）。

---

## 一、标准文章模板（参考 `hello-blog.md`）

新建或整理可发布文章时，优先按以下结构输出：

```markdown
---
title: 文章标题
date: YYYY-MM-DD
tags:
  - 标签一
  - 标签二
summary: 一句话概括文章核心内容，40～120 字，单行纯文本，用于列表卡片、详情页副标题与 SEO 描述。
draft: false
---

开篇导语：2～4 句话直接点明背景或核心观点，自然引出正文。

## 小节标题一

正文内容，使用标准 Markdown 排版（短段落、必要时用列表或表格增强可读性）。

## 小节标题二

正文内容。

## 结语

收束全文观点或给出下一步思考。
```

---

## 二、Frontmatter 字段规范

### 1. 标准字段（每篇必含，对齐 `hello-blog.md`）

| 字段 | 必填 | 格式与要求 | 说明 |
| --- | --- | --- | --- |
| `title` | 是 | 单行非空字符串 | 文章主标题；若含冒号 `:` 等特殊字符，整句用双引号包裹 |
| `date` | 是 | `YYYY-MM-DD` | 发布日期（同步脚本自动映射为 Astro `pubDate`） |
| `tags` | 是 | YAML 多行列表（`- 标签`） | 2～5 个精准标签，**不要带 `#` 号** |
| `summary` | 是 | 单行纯文本（40～120 字） | 摘要简介（映射为 Astro `description`）；禁止换行与 Markdown 符号 |
| `draft` | 是 | `false` / `true` | `false` = 可发布；`true` = 草稿，发布脚本会自动跳过 |

> **关于 `draft` 的默认策略**：
> - 用户明确要求“整理成可发布版本 / 直接发布模板”时，设为 `draft: false`。
> - 用户只是起草大纲、记录素材或说明“先存草稿”时，设为 `draft: true`。
> - **任何非正式博文**（如本 `AGENTS.md`、提纲、素材笔记）若放在本目录下，**必须**写 `draft: true` 与 `publish: false`，否则会被发布脚本扫描并公开上线。

### 2. 可选扩展字段（按需添加，不填则走默认值）

| 字段 | 可选值 / 格式 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `category` | 单个字符串（如 `随笔`、`技术`、`工具`、`思考`、`生活`） | `随笔` | 展示在详情页面包屑导航；必须是单个字符串，不要写数组 |
| `slug` | 仅小写字母、数字和 `-`（禁止 `/` 与空格） | 由文件名自动生成 | 自定义文章 URL（`/blog/posts/<slug>/`）；中文长标题建议补充简短英文 `slug` |
| `updated` | `YYYY-MM-DD` | 无 | 文章大幅修订时的更新日期（映射为 Astro `updatedDate`） |
| `pinned` | `true` / `false` | `false` | 是否置顶展示 |
| `accent` | `cyan` / `amber` / `moss` / `slate` | `cyan` | 页面主题强调色，只能从这 4 个值中选择 |

### 3. YAML 解析硬性限制（适配 `publish-blog.py`）

发布脚本采用轻量 YAML 解析器，编写 Frontmatter 时必须遵守：
- 所有标量值必须**单行**，严禁使用 YAML 多行块语法（`|`、`>`）或嵌套对象。
- 列表字段（`tags`）使用标准 `- 条目` 缩进格式或单行 `["a", "b"]`。
- 不要在 Frontmatter 中添加多余的剪藏元数据（如 `source`、`author: ["[[...]]"]`、`created` 等）；若把剪藏笔记改写为正式博文，应清理无关字段，只保留上述规范字段。
- `title` 和 `summary` 中不要出现站点保留校验关键词（`resume-v2`、`coffee-map`、`fixlife`）。

---

## 三、正文排版与兼容性规范

1. **标题层级（避免双 H1）**：
   - Astro 页面模板已自动将 Frontmatter 的 `title` 渲染为页面主标题 `<h1>`，右侧/移动端目录（TOC）仅提取 `##`（H2）和 `###`（H3）。
   - 因此正文建议直接从导语开始，章节使用 `##` 和 `###`（除非用户明确要求像 `hello-blog.md` 一样在文首保留 `# 标题`）。
2. **图片引用**：
   - 支持 Obsidian 语法 `![[图片名.png]]`（或 `![[图片名.png|说明文字]]`）及标准 Markdown `![说明文字](路径或https链接)`。
   - 本地图片**必须**存放在 `/Users/Zhuanz/obsidian/blog`（或其子目录）或 `/Users/Zhuanz/obsidian/jinshi` 下，发布脚本才会自动收集并改写为 `/blog/images/obsidian/...` 路径；放到其他目录会导致线上图片失效。
3. **链接与 Markdown 语法**：
   - 正文使用标准 GFM Markdown（段落、标题、列表、引用、表格、带语言标识的代码块）。
   - **禁止在已发布正文中使用 Obsidian 内部双链 `[[其他笔记]]`**（发布脚本仅转换图片嵌入 `![[...]]`，不会转换普通双链，线上会直接暴露原始中括号）。外部链接请使用标准 `[链接文字](https://...)`。
   - 避免依赖 Obsidian 专属语法（如 Dataview、`%%注释%%`、非标准 Callout）。
4. **文件名规范**：
   - 文章直接放在 `/Users/Zhuanz/obsidian/blog/` 根目录（或清晰分类子目录），扩展名为 `.md`。
   - 英文短标题可直接用 kebab-case（如 `hello-blog.md`）；中文标题可直接用文章名作文件名，并按需在 Frontmatter 补充英文 `slug`。

---

## 四、操作边界与发布规则

- **不擅自触发线上发布**：AI 仅负责在 `/Users/Zhuanz/obsidian/blog` 下撰写、整理和校验 Markdown 文件；**除非用户明确要求“立即发布/同步上线”**，不要自动运行 `.scripts/publish-blog.py`。
- **不修改脚本与状态文件**：不要改动 `.scripts/publish-blog.py` 及 `.scripts/.synced-state.json`。
- **本地命令**：如用户明确要求发布，在 macOS 下使用 `python3 /Users/Zhuanz/obsidian/blog/.scripts/publish-blog.py`（也可由用户在 Obsidian 命令面板执行 `发布博客到 chen`）。

---

## 五、交付前自检清单

每次生成或改写完一篇待发布文章后，逐项核对：

- [ ] 顶部有完整有效的 YAML Frontmatter，包含 `title`、`date`、`tags`、`summary`、`draft`
- [ ] `date` 为 `YYYY-MM-DD`，`summary` 为单行纯文本（40～120 字，无 Markdown 符号）
- [ ] `tags` 为列表且不含 `#` 号；若有 `accent`，值属于 `cyan / amber / moss / slate`
- [ ] 正文结构清晰，使用 `##` / `###` 组织目录，无残留 Obsidian `[[双链]]` 或剪藏噪音（如“当前文章 / 专栏目录 / 简介”）
- [ ] 所有本地图片均在脚本可检索目录内，外链图地址有效
- [ ] 若为草稿或非正文文档，已正确标记 `draft: true`
