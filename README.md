# Skill Gallery · 精品 AI 技能图鉴

把 Matt Pocock（`mattpocock/skills`）与土豆姐 Lauren Tan（`pstack`）的 AI 编程方法论，连同 26 件设计、前端与内容精品技能，做成一座可浏览、可检索、可分享的视觉图鉴。

**在线访问：** https://wulinjun007.github.io/skill-gallery/

![Skill Gallery 预览](public/og.png)

## 这里有什么

| 板块 | 数量 | 说明 |
| --- | --- | --- |
| 方法论核心 | 14 | 文章与两个仓库里最值得带走的技能，按五步工作流排列，配中英双语细读 |
| 精品画廊 | 26 | 设计美学、前端工程、智能体、内容与研究四个方向的精选技能 |
| 原仓库全库 | 82 | `mattpocock/skills` 与 `pstack` 的其余技能，保留原名与原始说明 |
| 原创封面 | 122 | 每件技能一张 1200 × 800 SVG 海报，全部由程序绘制 |

总计 **96 个 Matt × pstack 技能**与 **40 件精品细读**，每一件都可以点开进入纸感阅读页，查看「为什么值得用 / 核心要点 / 安装命令 / 相关信息 / 相关技能」。

### 四条原则，五步工作流

1. **先把需求问清楚，再开始执行** — `in-your-own-words`、`grilling`、`reframe`、`sharpen`
2. **验证先行，再写功能** — `create-verification-skill`、`tdd`、`handoff`
3. **用结构约束，而非文档堆叠** — `correct`、`no-prose`、`improve-codebase-architecture`，以及「架构 > 类型 > 自动化检查 > 自动化测试 > 文档规则」五层约束
4. **每一次纠错，都是一次改进工作环境的机会** — `retro`、`correct`、`no-prose`、`bro`

## 设计语言

视觉参考 [linjun-blog](https://wulinjun007.github.io/linjun-blog/) 的 Cobalt Kinetic Minimalism：

- 深空星野 + Canvas 2D 点阵粒子星球与轨道弧线（支持深色 / 浅色主题、鼠标视差、`prefers-reduced-motion`）
- 超大粗体中文标题 + 可点击轮换关键词
- 无边距媒体式版式、胶囊按钮、等宽字体元信息
- `Spotlight` 三张图鉴依次叠放的 sticky deck
- 浅色纸张质感的阅读页、阅读进度条、前后篇与相关推荐
- 中 / 英即时切换（含 `html lang` 与本地持久化）、深 / 浅主题切换、左侧阅读进度尺、右下角主题按钮、移动端抽屉菜单

## 技术栈

- **Vite 6 + React 19 + TypeScript**，手写 CSS（无 UI 框架）
- **lucide-react** 图标，**@fontsource-variable/roboto** 自托管字体（中文回退 PingFang SC）
- 哈希深链 `#/skill/<slug>`，可直接分享任意图鉴；浏览器前进 / 后退可关闭与切换
- 静态构建，部署于 GitHub Pages（`gh-pages` 分支，`base: /skill-gallery/`）

## 本地运行

```bash
npm install
npm run dev        # http://127.0.0.1:5199
npm run build      # 类型检查 + 构建到 dist/
npm run preview    # http://127.0.0.1:4199/skill-gallery/
npm run covers     # 重新生成 122 张 SVG 封面
```

## 目录结构

```
skill-gallery/
├── public/
│   ├── covers/                # 122 张 SVG 原创封面
│   ├── covers-manifest.json   # 封面清单
│   ├── og.png / favicon.svg
│   └── .nojekyll
├── scripts/
│   ├── generate_covers.py     # 确定性程序化封面生成器（Python + SVG）
│   └── repo_extra.json        # 82 个原仓库技能元数据
├── src/
│   ├── components/            # Nav / Hero / HeroCanvas / Method / Spotlight /
│   │                          # Gallery / RepoIndex / Origins / Reader / Footer / Chrome
│   ├── data/gallery.ts        # 14 核心 + 26 精选 + 82 原仓库技能（中英双语）
│   ├── data/repo_extra.json
│   ├── i18n.ts / lib.ts / types.ts / styles.css
│   └── App.tsx / main.tsx
└── index.html
```

## 封面是怎么来的

所有封面均由 `scripts/generate_covers.py` 使用固定随机种子绘制为 1200 × 800 的 SVG，不依赖任何外部图片素材：14 个核心技能各有一套定制图形（决策树、五层金字塔、红绿测试、交接文档等），26 个精选与 82 个原仓库技能使用 6 种抽象生成构图与 10 套配色。直接以 `<img src="covers/<slug>.svg">` 加载，体积小、任意分辨率清晰。

## 数据来源与致谢

- [mattpocock/skills](https://github.com/mattpocock/skills) — Matt Pocock，*Skills for Real Engineers*
- [backnotprop/pstack](https://github.com/backnotprop/pstack)（上游位于 [cursor/plugins](https://github.com/cursor/plugins)）— Lauren Tan（土豆姐 / @poteto）
- 微信公众号文章《让 AI Coding 效率翻倍的 4 个思路》：https://mp.weixin.qq.com/s/g37CI5CqDnidY_vXs5bwvQ
- Bilibili 访谈片段：https://www.bilibili.com/video/BV1vfyczoE7U/
- 其余 26 件精选技能来自 Anthropic、Vercel Labs、OpenAI、shadcn、Remotion、Emil Kowalski 等公开仓库
- 设计语言参考：[wulinjun007/linjun-blog](https://github.com/wulinjun007/linjun-blog)

## License

[MIT](LICENSE)
