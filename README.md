# Skill Gallery · 精品 AI 技能图鉴

把 Matt Pocock（`mattpocock/skills`）与土豆姐 Lauren Tan（`pstack`）的 AI 编程方法论，连同 26 件 SkillAtlas 公开目录精选技能，做成一座可浏览、可检索、可分享的视觉图鉴；并**单独**收录 SkillAtlas 从 24 个公开来源聚合的 17,735 个全量技能目录，两类内容严格分区、互不混排。

**在线访问：** https://wulinjun007.github.io/skill-gallery/

![Skill Gallery 预览](public/og.png)

## 两大来源分区

| 分区 | 来源 | 数量 | 说明 |
| --- | --- | --- | --- |
| **Matt × 土豆姐 方法论文库** | `mattpocock/skills`、`backnotprop/pstack` | 96 | 14 个方法论核心 + 82 个原仓库技能，全部中英双语细读，每个附 3 条使用要点 |
| **SkillAtlas 精选画廊** | SkillAtlas 公开目录 | 26 | 设计美学、前端工程、智能体、内容与研究四个方向，带原创海报与细读 |
| **SkillAtlas 全量目录** | 24 个公开技能目录 | 17,735 | 独立青绿色分区，支持关键词、分类、L1–L5 等级、来源检索与排序，带详情页 |

- **原创封面 122 张**（1200 × 800 SVG，程序绘制）：14 方法论核心 + 26 精选 + 82 原仓库技能。
- **分类海报 14 张**（1200 × 800 SVG）：用于全量目录 14 个分类的缩略图与详情页。
- 全量目录 17,735 个技能来自 agent-skills.md、skills.sh、clawskills.sh、SkillHub、MCP Market 等 24 个公开站点与 GitHub 仓库，**不包含** Matt 与土豆姐的 96 个技能；其中 4,714 条带中文简介，其余保留来源原文并明确标注「英文原文」。

### 四条原则，五步工作流（Matt × 土豆姐）

1. **先把需求问清楚，再开始执行** — `in-your-own-words`、`grilling`、`reframe`、`sharpen`
2. **验证先行，再写功能** — `create-verification-skill`、`tdd`、`handoff`
3. **用结构约束，而非文档堆叠** — `correct`、`no-prose`、`improve-codebase-architecture`，以及「架构 > 类型 > 自动化检查 > 自动化测试 > 文档规则」五层约束
4. **每一次纠错，都是一次改进工作环境的机会** — `retro`、`correct`、`no-prose`、`bro`

## 页面结构

1. **Hero** — 深空星野 + Canvas 2D 点阵粒子星球、轨道弧线、关键词轮换，实时统计 17,735 / 96 / 40 / 122
2. **01 · METHOD** — 四条原则、五步工作流（14 个核心技能）、五层约束倒金字塔
3. **02 · SPOTLIGHT** — 三张图鉴依次叠放的 sticky deck（`grilling` / `create-verification-skill` / `correct`）
4. **03 · MATT × PSTACK REPO** — 82 个原仓库技能全收录：中文标题与简介、3 条要点、slug、可切换 EN
5. **04 · GALLERY** — 40 张海报画廊，可按**来源**（全部 40 / Matt × 土豆姐 14 / SkillAtlas 精选 26）、主题、L1–L5、关键词筛选
6. **05 · SKILLATLAS CATALOG** — 独立全量目录：懒加载 `catalog.json`，搜索 + 分类 + 等级 + 24 来源 + 排序，分页加载；点击进入纸感详情页（来源原文对照、安装命令、收录来源、技能信息、同分类热门）
7. **06 · ORIGINS** — Matt、土豆姐与原文 / 视频出处，以及 SkillAtlas 全量目录说明
8. **Footer** — 快速开始安装命令、GitHub 仓库、巨型水印

### 交互与设计

- 设计语言参考 [linjun-blog](https://wulinjun007.github.io/linjun-blog/) 的 Cobalt Kinetic Minimalism：无边距媒体版式、胶囊按钮、等宽元信息、悬浮光晕卡片、纸感阅读页
- 中 / 英即时切换 + 深 / 浅主题切换（`localStorage` 持久化、`html lang` / `theme-color` 同步）
- 纸感阅读页（`#/skill/<slug>`）与全量目录详情页（`#/catalog/<id>`）均支持深链分享、复制链接、前后篇 / 相关技能、ESC 关闭、滚动进度条
- 左侧进度尺、右下角主题按钮、移动端抽屉菜单；响应式覆盖 390 / 820 / 1440，无横向溢出；支持 `prefers-reduced-motion`

## 技术栈

- **Vite 6 + React 19 + TypeScript**，手写 CSS（无 UI 框架）
- **lucide-react** 图标，**@fontsource-variable/roboto** 自托管字体（中文回退 PingFang SC）
- 全量目录数据（7.7 MB，gzip 约 2 MB）在分区接近视口时才 `fetch`，加载后模块级缓存
- 静态构建，部署于 GitHub Pages（`gh-pages` 分支，`base: /skill-gallery/`）

## 本地运行

```bash
npm install
npm run dev        # http://127.0.0.1:5199
npm run build      # 类型检查 + 构建到 dist/
npm run preview    # http://127.0.0.1:4199/skill-gallery/
npm run covers     # 重新生成 122 张技能封面 + 14 张分类海报
```

## 目录结构

```
skill-gallery/
├── public/
│   ├── covers/                 # 122 张技能 SVG 封面
│   ├── covers/categories/      # 14 张分类 SVG 海报
│   ├── covers-manifest.json
│   ├── data/catalog.json       # SkillAtlas 17,735 个技能（来自 24 个公开来源）
│   ├── og.png / favicon.svg / .nojekyll
├── scripts/
│   ├── generate_covers.py          # 122 张技能封面的确定性生成器
│   ├── generate_category_covers.py # 14 张分类海报（复用前者的绘制函数）
│   └── repo_extra.json             # 82 个原仓库技能元数据
├── src/
│   ├── components/             # Nav, Hero, HeroCanvas, Method, Spotlight, RepoIndex,
│   │                           # Gallery, Catalog, CatalogModal, Origins, Reader, PosterCard, Footer, Chrome
│   ├── data/gallery.ts         # 14 核心 + 26 精选 + 82 原仓库技能（中英双语）
│   ├── data/extra_i18n.json    # 82 个原仓库技能的中英标题 / 简介 / 为什么 / 3 条要点 / 标签
│   ├── data/repo_extra.json
│   ├── data/catalog.ts         # 全量目录类型、24 来源元数据、分类标签与懒加载
│   ├── i18n.ts / lib.ts / types.ts / styles.css
│   └── App.tsx / main.tsx
└── index.html
```

## 封面是怎么来的

所有封面与分类海报均由 Python 脚本以固定随机种子绘制为 1200 × 800 的 SVG，不依赖任何外部图片素材：14 个核心技能各有一套定制图形（决策树、五层金字塔、红绿测试、交接文档等），26 个精选与 82 个原仓库技能使用 6 种抽象生成构图与 10 套配色，14 个分类海报复用同一套抽象绘制函数。直接以 `<img src="covers/...">` 加载，体积小、任意分辨率清晰。

## 数据来源与致谢

- **Matt × 土豆姐 方法论文库**
  - [mattpocock/skills](https://github.com/mattpocock/skills) — Matt Pocock，*Skills for Real Engineers*
  - [backnotprop/pstack](https://github.com/backnotprop/pstack)（上游位于 [cursor/plugins](https://github.com/cursor/plugins)）— Lauren Tan（土豆姐 / @poteto）
  - 微信公众号文章《让 AI Coding 效率翻倍的 4 个思路》：https://mp.weixin.qq.com/s/g37CI5CqDnidY_vXs5bwvQ
  - Bilibili 访谈片段：https://www.bilibili.com/video/BV1vfyczoE7U/
- **SkillAtlas 精选与全量目录**
  - 26 件精选来自 Anthropic、Vercel Labs、OpenAI、shadcn、Remotion、Emil Kowalski 等公开仓库
  - 全量目录来自 SkillAtlas 聚合的 24 个公开技能目录与 GitHub 仓库（列表见 `src/data/catalog.ts`），17,735 个技能与两个人的 96 个技能完全分开
- 设计语言参考：[wulinjun007/linjun-blog](https://github.com/wulinjun007/linjun-blog)

## License

[MIT](LICENSE)
