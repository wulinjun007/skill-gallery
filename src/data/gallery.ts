import type { Bi, Collection, Lang, Origin, SkillItem } from '../types'
import extraRaw from './repo_extra.json'
import extraI18n from './extra_i18n.json'

const BASE = import.meta.env.BASE_URL || '/'
export const coverUrl = (slug: string) => `${BASE}covers/${slug}.svg`

export const LEVEL_INFO: Record<number, { short: Bi; name: Bi; color: string }> = {
  1: { short: { zh: '认知', en: 'Advise' }, name: { zh: '认知洞察', en: 'Perceive & Advise' }, color: '#7fb2ff' },
  2: { short: { zh: '生成', en: 'Create' }, name: { zh: '生成创作', en: 'Generate & Create' }, color: '#ffb08f' },
  3: { short: { zh: '执行', en: 'Execute' }, name: { zh: '工具执行', en: 'Tool Execution' }, color: '#6fe0b8' },
  4: { short: { zh: '编排', en: 'Orchestrate' }, name: { zh: '流程编排', en: 'Workflow Orchestration' }, color: '#b6a0ff' },
  5: { short: { zh: '自主', en: 'Autonomous' }, name: { zh: '自主智能体', en: 'Autonomous Agent' }, color: '#ffc978' },
}

export const COLLECTIONS: { key: 'all' | Collection; label: Bi; en: string }[] = [
  { key: 'all', label: { zh: '全部主题', en: 'All topics' }, en: 'All topics' },
  { key: 'method', label: { zh: '方法论核心', en: 'Method core' }, en: 'Method core' },
  { key: 'design', label: { zh: '设计美学', en: 'Design & craft' }, en: 'Design & craft' },
  { key: 'web', label: { zh: '前端工程', en: 'Web engineering' }, en: 'Web engineering' },
  { key: 'agent', label: { zh: '智能体', en: 'Agents' }, en: 'Agents' },
  { key: 'content', label: { zh: '内容与研究', en: 'Content & research' }, en: 'Content & research' },
]

export const ORIGIN_LABEL: Record<Origin, Bi> = {
  matt: { zh: 'Matt Pocock', en: 'Matt Pocock' },
  pstack: { zh: '土豆姐 pstack', en: 'Lauren Tan · pstack' },
  both: { zh: 'Matt × 土豆姐', en: 'Matt × Lauren Tan' },
  atlas: { zh: 'SkillAtlas 精选', en: 'SkillAtlas picks' },
}

export const STEPS: { step: number; label: Bi; hint: Bi; short: Bi }[] = [
  { step: 1, short: { zh: '问清', en: 'ALIGN' }, label: { zh: '把需求问清楚', en: 'Align before you build' }, hint: { zh: '复述、追问、借词、做深', en: 'Restate, grill, reframe, sharpen' } },
  { step: 2, short: { zh: '写清', en: 'SPECIFY' }, label: { zh: '把讨论变成 Spec 与 Ticket', en: 'Turn talk into specs & tickets' }, hint: { zh: '一份事实源，一组垂直切片', en: 'One source of truth, vertical slices' } },
  { step: 3, short: { zh: '验证', en: 'VERIFY' }, label: { zh: '先建立验证，再开始实施', en: 'Build the proof before the feature' }, hint: { zh: '验证 Skill + 先失败后通过', en: 'Verification skill + red-green loop' } },
  { step: 4, short: { zh: '交接', en: 'HAND OFF' }, label: { zh: '清楚地交接与说明', en: 'Hand off & explain clearly' }, hint: { zh: '新上下文接手，人话同步进度', en: 'Fresh context picks up; humans stay in the loop' } },
  { step: 5, short: { zh: '约束', en: 'ENFORCE' }, label: { zh: '把纠错变成结构约束', en: 'Turn corrections into constraints' }, hint: { zh: '架构 > 类型 > 检查 > 测试 > 文档', en: 'Architecture > types > checks > tests > docs' } },
]

export const PRINCIPLES: {
  n: number
  title: Bi
  desc: Bi
  skills: string[]
  accent: string
}[] = [
  {
    n: 1,
    title: { zh: '先问清楚，再开始执行', en: 'Ask first, then build' },
    desc: {
      zh: '能说清楚的，让 AI 先用自己的话复述目标与问题；说不清楚的，让 AI 按决策树一轮轮追问，每个问题都带推荐答案。多问一轮，省掉后面大量返工。',
      en: 'If the ask is clear, have the AI restate the goal and problem first. If it is fuzzy, let it interview you down a decision tree — every question carrying a recommended answer.',
    },
    skills: ['in-your-own-words', 'grilling', 'reframe', 'sharpen', 'to-spec', 'to-tickets'],
    accent: '#6c8bff',
  },
  {
    n: 2,
    title: { zh: '验证先行，再写功能', en: 'Proof first, then code' },
    desc: {
      zh: '先建立客观、可重复运行的验证机制：项目专属验证 Skill、会先失败的回归测试。AI 能自己运行、自己发现问题、自己修复，结果不再靠“看起来对”。',
      en: 'Give the agent an objective, repeatable way to prove behavior — a project-local verification skill and a regression test that fails before the fix. Then it can check its own work.',
    },
    skills: ['create-verification-skill', 'tdd', 'handoff'],
    accent: '#2dd4bf',
  },
  {
    n: 3,
    title: { zh: '用结构约束，而非文档堆叠', en: 'Encode constraints in structure' },
    desc: {
      zh: '把重复出现的错误堵在最高层：架构 > 类型系统 > 自动化检查 > 自动化测试 > 文档规则。能由代码表达的规则，就不该继续留在越来越长的提示词里。',
      en: 'Stop repeated mistakes at the highest layer that works: architecture, then types, automated checks, automated tests — and only at the bottom, prose rules.',
    },
    skills: ['correct', 'no-prose', 'improve-codebase-architecture'],
    accent: '#a78bfa',
  },
  {
    n: 4,
    title: { zh: '每次纠错，都是一次环境升级', en: 'Every correction upgrades the environment' },
    desc: {
      zh: '不要只提醒 AI “下次注意”。复盘一次会话，把踩过的坑变成导航指针、自动检查、更小的规则文件，或者一个让错误再也无法发生的架构。',
      en: 'Do not just tell the agent to be careful next time. Retro a session and turn every stumble into better navigation, an automated check, leaner steering docs, or architecture that makes the error impossible.',
    },
    skills: ['retro', 'correct', 'no-prose', 'bro'],
    accent: '#ffb56b',
  },
]

export const CONSTRAINT_LAYERS: { n: number; label: Bi; note: Bi; w: number; color: string }[] = [
  { n: 1, label: { zh: '架构约束', en: 'Architecture' }, note: { zh: '从设计上消除犯错的可能', en: 'Design the mistake out of existence' }, w: 100, color: '#7c9bff' },
  { n: 2, label: { zh: '类型约束', en: 'Type system' }, note: { zh: '让错误代码无法通过编译', en: 'Make wrong code fail to compile' }, w: 88, color: '#67d8ff' },
  { n: 3, label: { zh: '自动化检查', en: 'Automated checks' }, note: { zh: 'lint / CI 拦住不合规合并', en: 'Lint and CI block bad merges' }, w: 76, color: '#ffc978' },
  { n: 4, label: { zh: '自动化测试', en: 'Automated tests' }, note: { zh: '让错误行为及时暴露', en: 'Expose wrong behavior fast' }, w: 64, color: '#c4a5ff' },
  { n: 5, label: { zh: '文档与规则', en: 'Docs & rules' }, note: { zh: '占比尽可能小', en: 'Keep it as small as possible' }, w: 52, color: '#8b95ad' },
]

/* ==========================================================================
   Core 14 — the methodology thread from the article + both repos
   ========================================================================== */
export const CORE: SkillItem[] = [
  {
    slug: 'in-your-own-words',
    title: { zh: '先复述，再动手', en: 'Restate before you build' },
    kicker: { zh: 'STEP 01 · 需求对齐', en: 'STEP 01 · ALIGN' },
    desc: {
      zh: '让 AI 先用自己的话复述它理解的目标与问题，在动手前暴露偏差。',
      en: 'Make the AI restate the goal and problem in its own words before it plans or writes code.',
    },
    why: {
      zh: '文章里的自动朗读器就是最好的例子：功能体验都复述对了，技术方案却选了一个会申请过多权限的无障碍服务。让 AI 先复述一遍，人只需要在关键偏差上纠正，就提前避免了一整轮返工。',
      en: 'The read-aloud app in the article is the perfect example: the AI understood the feature, but proposed an accessibility-service hack that needed too many permissions. One restatement surfaced the wrong technical call before any code existed.',
    },
    points: {
      zh: ['先让 AI 复述目标、问题与成功标准', '同时列出功能体验、技术方案与核心流程', '人只纠正偏差，不必写长篇提示词', '适合“需求看似清楚、理解容易跑偏”的任务'],
      en: ['Have the AI restate the goal, problem and success criteria', 'Ask for the intended experience, technical approach and core flow', 'Humans only correct drift — no long prompt required', 'Best when the ask sounds clear but can be read two ways'],
    },
    author: 'Lauren Tan（土豆姐）',
    origin: 'pstack',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill in-your-own-words',
    level: 1,
    collection: 'method',
    step: 1,
    principles: [1],
    tags: ['需求对齐', '复述', '低成本'],
    cover: coverUrl('in-your-own-words'),
    core: true,
  },
  {
    slug: 'grilling',
    title: { zh: '用追问把想法问成选择题', en: 'Grill the plan into shape' },
    kicker: { zh: 'STEP 01 · 决策树追问', en: 'STEP 01 · DECISION TREE' },
    desc: {
      zh: '按决策树逐轮追问，每个问题都带推荐答案，把模糊想法收敛成共识。',
      en: 'Interview relentlessly down a decision tree — every question comes with a recommended answer.',
    },
    why: {
      zh: '一句“想做一个离家时提醒带饭的 App”，被 grilling 拆成了 25 个问题：给谁用、先做哪个平台、用什么判断离家、提醒强度如何……每个问题都是选择题，答完，功能范围也就确定了。',
      en: 'A one-line reminder-app idea became 25 questions: who is it for, which platform first, how do we detect leaving home, how loud should the alert be? Each one is a multiple-choice question. Answer them and the scope is settled.',
    },
    points: {
      zh: ['把决策整理成树，每一轮只问当前能问的“前沿问题”', '问题编号，并给出自己的推荐答案', '等用户回答后再进入下一轮，避免一次抛出所有细节', '适合需求模糊、方案未定的早期阶段；`/grill-me` 是它的快捷别名'],
      en: ['Map decisions as a tree and ask the current “frontier” per round', 'Number every question and attach your recommended answer', 'Wait for answers before opening the next round', 'Built for fuzzy early-stage ideas; `/grill-me` is the quick alias'],
    },
    author: 'Matt Pocock',
    origin: 'matt',
    repo: 'mattpocock/skills',
    repoUrl: 'https://github.com/mattpocock/skills',
    install: 'npx skills add mattpocock/skills --skill grilling',
    level: 1,
    collection: 'method',
    step: 1,
    principles: [1],
    tags: ['追问', '决策树', '需求澄清'],
    cover: coverUrl('grilling'),
    core: true,
    featured: true,
  },
  {
    slug: 'reframe',
    title: { zh: '用专业术语重写需求', en: 'Borrow the expert words' },
    kicker: { zh: 'STEP 01 · 术语升级', en: 'STEP 01 · VOCABULARY' },
    desc: {
      zh: '从项目出发提炼 8–12 个真正影响方案的专业术语，再用这些词重述需求。',
      en: 'Extract 8–12 expert terms that would change the build, then use them to reframe the ask.',
    },
    why: {
      zh: '“学一些新词，你只能问出你想象得到的东西。” 知道 Coyote Time 和 Hit Stop，几个词就能说清普通人几百个词都描述不清的手感需求。reframe 把找词、解释、借词、重述做成了一个技能。',
      en: 'You can only ask for what you have words for. Once you know “Coyote Time” and “Hit Stop”, a whole game-feel brief fits in a sentence. reframe finds those words, explains them, borrows from neighbouring fields, and rewrites your ask.',
    },
    points: {
      zh: ['从你的代码、文件和描述出发，而不是泛泛的摘要', '列出 8–12 个术语：含义、对应需求、真实项目引用、能让你怎么向 Agent 提要求', '从相邻领域借词，并说明类比成立与失效之处', '用新术语重新组织需求'],
      en: ['Starts from your own files, code and description — not a generic summary', 'Gives 8–12 terms: meaning, the part of your ask it names, a real-world reference, and what it lets you request', 'Borrows terms from neighbouring fields, noting where the analogy breaks', 'Reframes the requirement in that vocabulary'],
    },
    author: 'Lauren Tan（土豆姐）',
    origin: 'pstack',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill reframe',
    level: 1,
    collection: 'method',
    step: 1,
    principles: [1],
    tags: ['术语', '需求表达', '跨领域'],
    cover: coverUrl('reframe'),
    core: true,
  },
  {
    slug: 'sharpen',
    title: { zh: '把提示词做深，而不是做大', en: 'Deeper prompts, not longer ones' },
    kicker: { zh: 'STEP 01 · 专家级重写', en: 'STEP 01 · SHARPEN' },
    desc: {
      zh: '从顶尖专家视角重写指令，补齐关键步骤、原始材料、方法与客观验证。',
      en: 'Rewrite the task from a top-expert view: missing steps, raw material, methods and outside proof.',
    },
    why: {
      zh: '“帮我把这个接口优化得更快”不是专家级需求。sharpen 不急着执行，而是先回答四个问题：专家会多做哪一步、从什么原始材料开始、用什么专业方法、除了 AI 自己还有谁能证明结果正确——然后把这些写回提示词。',
      en: '“Make this API faster” is not an expert brief. sharpen refuses to execute first: it names what a top practitioner would add, the rawest material they would start from, the tools they would use, and what outside the model would prove the result is right.',
    },
    points: {
      zh: ['补全专家会做、但你没提到的关键步骤', '指明最原始的材料，而不是已经被咀嚼过的输入', '指定专业方法与工具', '要求独立于 AI 的客观证明；可由实验决定的选择，先做原型再推荐'],
      en: ['Adds the critical steps an expert would take that you did not ask for', 'Names the rawest source material instead of pre-digested inputs', 'Specifies methods and tools of the trade', 'Asks for proof outside the model; choices an experiment can settle get prototyped'],
    },
    author: 'Lauren Tan（土豆姐）',
    origin: 'pstack',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill sharpen',
    level: 2,
    collection: 'method',
    step: 1,
    principles: [1, 2],
    tags: ['提示词', '专家视角', '验证标准'],
    cover: coverUrl('sharpen'),
    core: true,
  },
  {
    slug: 'to-spec',
    title: { zh: '把长对话压成一份 Spec', en: 'Turn the chat into a spec' },
    kicker: { zh: 'STEP 02 · 事实源', en: 'STEP 02 · SOURCE OF TRUTH' },
    desc: {
      zh: '不再追问，直接把讨论与代码理解综合成结构严密、可发布的技术规格。',
      en: 'No more interview — synthesize the conversation and codebase into one publishable spec.',
    },
    why: {
      zh: '需求聊完时，上下文已经又长又杂。直接在原会话里写代码，约束很容易被淹没。to-spec 把讨论提炼成问题陈述、方案、用户故事、技术边界与验收标准，发布到 issue tracker，成为后续工作的唯一事实源。',
      en: 'By the time requirements settle, the thread is long and noisy. Coding there buries constraints. to-spec distills the chat into problem, solution, user stories, seams and acceptance criteria, then publishes it as the single source of truth.',
    },
    points: {
      zh: ['只综合已有上下文，不再发起访谈', '沿用项目术语表与既有 ADR', '明确测试接缝（seam）与验收标准', '发布到 GitHub / issue tracker，后续 skill 直接引用'],
      en: ['Synthesizes what is already known — no new interview', 'Uses the project glossary and existing ADRs', 'Names test seams and acceptance criteria up front', 'Publishes to the issue tracker so later skills can reference it'],
    },
    author: 'Matt Pocock',
    origin: 'matt',
    repo: 'mattpocock/skills',
    repoUrl: 'https://github.com/mattpocock/skills',
    install: 'npx skills add mattpocock/skills --skill to-spec',
    level: 2,
    collection: 'method',
    step: 2,
    principles: [1],
    tags: ['Spec', '文档', 'Issue Tracker'],
    cover: coverUrl('to-spec'),
    core: true,
  },
  {
    slug: 'to-tickets',
    title: { zh: '拆成能独立验收的垂直切片', en: 'Slice into tracer-bullet tickets' },
    kicker: { zh: 'STEP 02 · 垂直切片', en: 'STEP 02 · VERTICAL SLICES' },
    desc: {
      zh: '把 spec 拆成一次会话能做完、能独立验收的小票，并标清阻塞关系。',
      en: 'Break a spec into small end-to-end tickets that fit one fresh context window, with explicit blockers.',
    },
    why: {
      zh: '“拆小”不是把任务切成互不相干的碎片，而是每一张票都从头到尾穿透一层。新上下文窗口拿一张票就能完成、验证、合并；依赖边也让并行和排序有据可依。',
      en: 'Slicing is not about chopping work into fragments. Each ticket cuts a thin, complete vertical path: a fresh context window can implement, verify and merge it. Declared blocking edges make order and parallelism obvious.',
    },
    points: {
      zh: ['每张 ticket 都是可独立验收的完整小功能', '显式声明 blocking / blocked-by 依赖关系', '体量控制在一次会话可以完成的范围', '标题与描述沿用项目的领域术语'],
      en: ['Every ticket is a complete, independently demoable slice', 'Blocking and blocked-by edges are declared explicitly', 'Sized to fit a single fresh session', 'Titles and descriptions stay in the project’s domain language'],
    },
    author: 'Matt Pocock',
    origin: 'matt',
    repo: 'mattpocock/skills',
    repoUrl: 'https://github.com/mattpocock/skills',
    install: 'npx skills add mattpocock/skills --skill to-tickets',
    level: 2,
    collection: 'method',
    step: 2,
    principles: [1],
    tags: ['任务拆分', 'Ticket', '依赖管理'],
    cover: coverUrl('to-tickets'),
    core: true,
  },
  {
    slug: 'create-verification-skill',
    title: { zh: '先造验证工具，再开始写功能', en: 'Build the proof before the feature' },
    kicker: { zh: 'STEP 03 · 验证先行', en: 'STEP 03 · VERIFY FIRST' },
    desc: {
      zh: '分析项目如何被真实驱动与取证，生成专属于该项目的验证 Skill。',
      en: 'Analyze how the real app can be driven and evidenced, then generate a project-local verification skill.',
    },
    why: {
      zh: '文章里最值得带走的一条：在让 AI 完成任务之前，先给它一套客观、可重复运行的验证机制。网页用浏览器自动化，安卓用模拟器或真机——AI 自己运行、自己发现、自己修，再跑一遍验证。',
      en: 'The most portable idea in the article: give the agent an objective, repeatable way to prove behavior before asking it to build. Browser automation for web, emulator or device for mobile — the agent drives, observes, fixes and re-runs.',
    },
    points: {
      zh: ['先“采访仓库”：界面、命令、API、关键路径与可驱动方式', '选择合适的验证驱动面：浏览器 / 模拟器 / 真机 / CLI', '生成项目级 verify-<app> skill：启动、操作、断言、证据、清理', '写给下一个冷启动的 Agent 看，而不是写给人看'],
      en: ['Interview the repo: surfaces, commands, APIs, critical paths and how it can be driven', 'Pick the right driver: browser, emulator, device or CLI', 'Generate a verify-<app> skill: launch, drive, assert, capture evidence, clean up', 'Written for a cold-start agent, not for a human reader'],
    },
    author: 'Lauren Tan（土豆姐）',
    origin: 'pstack',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill create-verification-skill',
    level: 4,
    collection: 'method',
    step: 3,
    principles: [2],
    tags: ['验证', '浏览器自动化', '证据'],
    cover: coverUrl('create-verification-skill'),
    core: true,
    featured: true,
  },
  {
    slug: 'tdd',
    title: { zh: '先写一个会失败的测试', en: 'Red → Green → Refactor' },
    kicker: { zh: 'STEP 03 · 红绿循环', en: 'STEP 03 · RED → GREEN' },
    desc: {
      zh: '先让错误可执行：写一个当前必败、修复后必过的测试，再改代码。',
      en: 'Make the bug executable first: a test that fails today and passes only when the behavior is truly fixed.',
    },
    why: {
      zh: '先写实现再补测试，测试可能反过来照着错误代码写，永远绿色。两个仓库都收了 TDD：pstack 的版本聚焦 bug 修复，先稳定复现；Matt 的版本把红绿循环写成可长期维护的行为规格。',
      en: 'If tests come after code, they can be written to match the bug and stay green forever. Both repos ship TDD: pstack’s focuses on reproducing a bug before touching production code; Matt’s turns the red-green loop into a durable behavior specification.',
    },
    points: {
      zh: ['测试验证对外行为，而不是内部实现', 'Bug 修复：先写稳定复现的失败回归测试', '选择最窄、最便宜的可执行检查', '如果测试需要重型脚手架或脆弱 mock，不强行造测试，改用最接近的验证'],
      en: ['Tests assert observable behavior, not implementation details', 'Bug fix: start with a focused regression test that reproduces the break', 'Choose the narrowest, cheapest executable check', 'If a test needs heavy harnesses or brittle mocks, skip it and use the nearest real verification'],
    },
    author: 'Matt Pocock × Lauren Tan',
    origin: 'both',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill tdd',
    level: 3,
    collection: 'method',
    step: 3,
    principles: [2],
    tags: ['TDD', '回归测试', '行为规格'],
    cover: coverUrl('tdd'),
    core: true,
  },
  {
    slug: 'handoff',
    title: { zh: '把会话交给下一个 Agent', en: 'Pass the baton cleanly' },
    kicker: { zh: 'STEP 04 · 干净交接', en: 'STEP 04 · HAND OFF' },
    desc: {
      zh: '把当前会话压缩成一份交接文档，让全新上下文的 Agent 立即接手。',
      en: 'Compact the current session into a handoff document so a fresh agent can pick up immediately.',
    },
    why: {
      zh: '不同模型各有所长，需求也已经写成 spec 与 ticket。handoff 不重复这些产物，只告诉下一个 Agent：现在做到哪、还剩什么、去哪里找、建议调用哪些 skill，以及所有状态都可能已经变化。',
      en: 'Models have different strengths, and the spec and tickets already exist. handoff does not repeat them — it points the next agent to where things stand, what remains, where to look and which skills to call, while warning that state may have moved on.',
    },
    points: {
      zh: ['开头写明时间，并提醒先核对分支 / PR / issue 状态', '只引用 spec、ticket、PR、ADR 的路径或链接，不重复正文', '列出“建议调用的 skills”', '默认写入系统临时目录，并脱敏密钥与敏感信息'],
      en: ['Timestamp the top and warn that branches, PRs and issues may have changed', 'Reference specs, tickets, PRs and ADRs by path or link instead of duplicating them', 'Include a “suggested skills” section for the next agent', 'Defaults to the OS temp directory and redacts secrets'],
    },
    author: 'Matt Pocock',
    origin: 'matt',
    repo: 'mattpocock/skills',
    repoUrl: 'https://github.com/mattpocock/skills',
    install: 'npx skills add mattpocock/skills --skill handoff',
    level: 3,
    collection: 'method',
    step: 4,
    principles: [2],
    tags: ['交接', '新上下文', '多 Agent'],
    cover: coverUrl('handoff'),
    core: true,
  },
  {
    slug: 'bro',
    title: { zh: '说人话，把刚才的结论讲清楚', en: 'Say it like a human' },
    kicker: { zh: 'STEP 04 · 说人话', en: 'STEP 04 · PLAIN WORDS' },
    desc: {
      zh: '把上一条满是术语的技术说明，重述成人能听懂的简单话。',
      en: 'Restate the last message in plain, coherent human language — zero jargon.',
    },
    why: {
      zh: '让 AI 通宵工作后，第二天最需要的不是更长的报告，而是一句“它到底做了什么”。bro 要求 AI 丢掉 MutationObserver、TTS 之类的词，像一个人跟另一个人说话那样把事情说清楚。',
      en: 'After an agent works overnight, you do not need a longer report — you need to know what actually happened. bro drops the internal names and explains it like one person talking to another.',
    },
    points: {
      zh: ['只重述上一条消息，不重新展开整场对话', '去掉行话、缩写与内部变量名', '说简单、说短、说连贯', '适合日报、进度同步与向非技术成员解释'],
      en: ['Restates only the last message — no re-explaining the whole thread', 'Strips jargon, acronyms and internal identifiers', 'Short, simple and coherent', 'Great for standups, status updates and non-technical stakeholders'],
    },
    author: 'Lauren Tan（土豆姐）',
    origin: 'pstack',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill bro',
    level: 1,
    collection: 'method',
    step: 4,
    principles: [4],
    tags: ['说人话', '沟通', '进度同步'],
    cover: coverUrl('bro'),
    core: true,
  },
  {
    slug: 'correct',
    title: { zh: '让下一个 Agent 不可能再犯', en: 'Make the mistake impossible' },
    kicker: { zh: 'STEP 05 · 五层约束', en: 'STEP 05 · FIVE LAYERS' },
    desc: {
      zh: '找出反复出现的错误类型，从架构到文档五层里选最高的一层堵住它。',
      en: 'Find repeated mistake classes and close each one at the highest layer that works.',
    },
    why: {
      zh: '与其在 AGENTS.md 里不断追加“不要这样做”，不如改仓库本身。文章里的五层约束倒金字塔：架构 > 类型 > 自动化检查 > 自动化测试 > 文档规则。越靠上的约束越确定、越省 token。',
      en: 'Instead of appending “do not do that” to AGENTS.md, change the repo. The five-layer inverted pyramid: architecture, types, automated checks, automated tests, and only then prose rules. Higher layers are more deterministic and cheaper in tokens.',
    },
    points: {
      zh: ['把重复两次以上的纠错归为一个错误类型', '第一优先：用架构消除可能性，让错误写法从设计上不成立', '其次：类型系统、lint / CI、自动化测试', '文档与规则永远放最底层，占比尽可能小'],
      en: ['Group corrections that happened twice or more into mistake classes', 'First choice: architecture — make the wrong move impossible by design', 'Next: type system, lint / CI, automated tests', 'Keep prose rules last and as small as possible'],
    },
    author: 'Lauren Tan（土豆姐）',
    origin: 'pstack',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill correct',
    level: 4,
    collection: 'method',
    step: 5,
    principles: [3, 4],
    tags: ['五层约束', '架构', '复盘'],
    cover: coverUrl('correct'),
    core: true,
    featured: true,
  },
  {
    slug: 'no-prose',
    title: { zh: '能写进代码的，别写进提示词', en: 'Enforce it, don’t narrate it' },
    kicker: { zh: 'STEP 05 · 文档减法', en: 'STEP 05 · KILL THE PROSE' },
    desc: {
      zh: '审计所有给 Agent 看的自然语言文档，把可执行的规则变成代码、类型、lint 与测试。',
      en: 'Audit every agent-facing prose file and replace enforceable rules with code, types, lints and tests.',
    },
    why: {
      zh: '非结构化文本是一种负债：占上下文、会互相冲突、会过时。no-prose 逐条审查 AGENTS.md、skills 与架构说明，能由工程机制约束的就转换后删掉，剩下的用消融实验证明它真的有用。',
      en: 'Unstructured prose is a liability: it eats context, contradicts itself and goes stale. no-prose classifies every claim, converts enforceable ones, deletes the text, and keeps the rest only if an ablation test proves it helps.',
    },
    points: {
      zh: ['逐条分类：复述代码 / 可机械执行 / 只能靠判断', '能转成类型、lint、测试的规则：先转换，再删原文', '剩下的提示词用 1–2 个真实任务做消融实验', '没有显著收益的规则就删除，记录前后字节数'],
      en: ['Classify each claim: restates code, mechanically enforceable, or irreducible judgment', 'For enforceable rules: convert to types, lints or tests, then delete the prose', 'Ablate what remains on 1–2 representative real tasks', 'Delete rules without measurable benefit; record before/after byte counts'],
    },
    author: 'Lauren Tan（土豆姐）',
    origin: 'pstack',
    repo: 'backnotprop/pstack',
    repoUrl: 'https://github.com/backnotprop/pstack',
    install: 'npx skills add backnotprop/pstack --skill no-prose',
    level: 3,
    collection: 'method',
    step: 5,
    principles: [3],
    tags: ['AGENTS.md', '消融实验', '规则减法'],
    cover: coverUrl('no-prose'),
    core: true,
  },
  {
    slug: 'retro',
    title: { zh: '把每次纠错变成环境升级', en: 'Upgrade the environment' },
    kicker: { zh: 'STEP 05 · 会话复盘', en: 'STEP 05 · RETRO' },
    desc: {
      zh: '复盘一次编程会话，找出浪费与卡点，把改进落到整个开发环境。',
      en: 'Retro a coding session and turn its friction into upgrades for the whole environment.',
    },
    why: {
      zh: 'AI 犯的错会重复。retro 不满足于“下次注意”，而是检查导航、自动化检查、上下文与工具：是不是花了很久才找到文件？是不是重复跑了没必要的命令？哪些错误本可以被 lint 提前拦住？',
      en: 'Agents repeat mistakes. retro is not about “being careful next time” — it inspects navigation, automated checks, context and tools. Did it hunt for a file? Re-run pointless commands? Hit an error a lint rule could have caught?',
    },
    points: {
      zh: ['复盘对象是环境，不是 Agent 的态度', '关注导航成本、重复工具调用、缺失信息与可自动化的检查', '输出具体、可执行的工程改动建议', '与 correct 配合，把建议落成结构约束'],
      en: ['The subject is the environment, not the agent’s attitude', 'Look for navigation cost, repeated tool calls, missing info and preventable errors', 'Output concrete engineering changes', 'Pair with correct to land each suggestion as structure'],
    },
    author: 'Matt Pocock',
    origin: 'matt',
    repo: 'mattpocock/skills',
    repoUrl: 'https://github.com/mattpocock/skills',
    install: 'npx skills add mattpocock/skills --skill retro',
    level: 1,
    collection: 'method',
    step: 5,
    principles: [4],
    tags: ['复盘', '环境改进', '自动化检查'],
    cover: coverUrl('retro'),
    core: true,
  },
  {
    slug: 'improve-codebase-architecture',
    title: { zh: '先改架构，让错误无处发生', en: 'Deepen the architecture' },
    kicker: { zh: 'STEP 05 · 深化模块', en: 'STEP 05 · DEEPEN' },
    desc: {
      zh: '扫描经常修改的代码区域，找出可深化模块并生成可视化 HTML 改造报告。',
      en: 'Scan frequently changed code for deepening opportunities and publish a visual HTML refactor report.',
    },
    why: {
      zh: '架构是最好的约束层。它优先看高频变更点，找出边界不合理、理解成本高、难测试的浅模块，用图文报告对比现状与目标结构，再通过追问把改造方案打磨清楚。',
      en: 'Architecture is the strongest constraint layer. It looks where code changes most, finds shallow modules that are hard to trace and test, and produces a visual before/after report — then grills through the chosen direction.',
    },
    points: {
      zh: ['用模块、接口、深度、接缝、适配器、局部性等统一词汇讨论', '优先处理经常修改、经常出错的区域', '生成包含现状 / 目标架构图与收益的 HTML 报告', '选定方向后，再用 grilling 打磨设计'],
      en: ['Uses one vocabulary: module, interface, depth, seam, adapter, locality', 'Prioritizes hot spots that change and break often', 'Produces an HTML report with before/after diagrams and leverage', 'Grills the chosen direction before any refactor starts'],
    },
    author: 'Matt Pocock',
    origin: 'matt',
    repo: 'mattpocock/skills',
    repoUrl: 'https://github.com/mattpocock/skills',
    install: 'npx skills add mattpocock/skills --skill improve-codebase-architecture',
    level: 3,
    collection: 'method',
    step: 5,
    principles: [3],
    tags: ['架构', '深模块', 'HTML 报告'],
    cover: coverUrl('improve-codebase-architecture'),
    core: true,
  },
]

/* ==========================================================================
   Atlas picks — 26 visually rich skills from the wider SkillAtlas catalog
   ========================================================================== */
const picks: Omit<SkillItem, 'collection' | 'core'>[] = [
  {
    slug: 'frontend-design', title: { zh: 'Frontend Design', en: 'Frontend Design' },
    kicker: { zh: '有主张的生产级界面', en: 'INTERFACES WITH A POINT OF VIEW' },
    desc: { zh: '摆脱千篇一律的 AI 审美，让界面从布局、字体到动效都有明确设计方向。', en: 'Escape generic AI aesthetics: layout, type, color and motion with an intentional direction.' },
    why: { zh: 'Anthropic 官方前端设计技能，核心是逼 Agent 先做有意识的设计决策，而不是套默认模板。适合落地页、作品集与产品界面。', en: 'Anthropic’s official frontend design skill pushes the agent to make deliberate design decisions instead of reaching for default templates.' },
    points: { zh: ['先定视觉方向，再写组件与样式', '对排版、留白、配色与动效做系统性选择', '避免常见 AI 模板脸与无意义装饰'], en: ['Set a visual direction before writing components', 'Make deliberate choices in type, spacing, color and motion', 'Avoid generic AI-template tells and decorative noise'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill frontend-design', level: 2, step: 0 as never, principles: [],
    tags: ['UI', 'Frontend', 'Design system'], cover: coverUrl('frontend-design'), featured: true,
  },
  {
    slug: 'taste-skill', title: { zh: 'Taste Skill', en: 'Taste Skill' },
    kicker: { zh: 'Anti-Slop 设计品味', en: 'ANTI-SLOP DESIGN TASTE' },
    desc: { zh: '把“品味”拆成可执行的设计规则与检查清单，让落地页不再像模板。', en: 'Turns “taste” into executable rules and checklists so landing pages stop looking templated.' },
    why: { zh: '给 AI 装上一套审美约束：方向先行、检查清单兜底、典型 AI 味禁令，适合对视觉质感有要求的前端任务。', en: 'A taste layer for agents: direction first, a finish checklist, and explicit bans on cliché AI styling.' },
    points: { zh: ['先选方向，再构建界面', '用检查清单验收视觉完成度', '明确禁止常见的 AI 套路审美'], en: ['Choose a direction before building', 'Verify finish with an explicit checklist', 'Ban the usual AI design clichés'] },
    author: 'Leonxlnx', origin: 'atlas', repo: 'Leonxlnx/taste-skill', repoUrl: 'https://github.com/Leonxlnx/taste-skill',
    install: 'npx skills add Leonxlnx/taste-skill --skill design-taste-frontend', level: 3, step: 0 as never, principles: [],
    tags: ['UI', 'Taste', 'Anti-slop'], cover: coverUrl('taste-skill'),
  },
  {
    slug: 'ui-ux-pro-max', title: { zh: 'UI/UX Pro Max', en: 'UI/UX Pro Max' },
    kicker: { zh: '设计智能库', en: 'DESIGN INTELLIGENCE' },
    desc: { zh: '覆盖 10 种技术栈的 UI/UX 设计智能库：规范、组件选型、交互模式与视觉风格。', en: 'UI/UX intelligence across 10 stacks: design standards, component choices, interaction patterns and styles.' },
    why: { zh: '在动手写组件前，先把设计规范和体验基线定下来。适合需要快速对齐视觉语言的中大型界面项目。', en: 'Sets the design baseline before components are written — useful when a larger UI needs a shared visual language fast.' },
    points: { zh: ['按技术栈给出设计规范', '覆盖组件、布局与交互模式', '提供风格选择与体验优化建议'], en: ['Stack-specific design standards', 'Component, layout and interaction patterns', 'Style directions and UX improvement guidance'] },
    author: 'nextlevelbuilder', origin: 'atlas', repo: 'nextlevelbuilder/ui-ux-pro-max-skill', repoUrl: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill',
    install: 'npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max', level: 1, step: 0 as never, principles: [],
    tags: ['UI/UX', 'Accessibility', 'Design'], cover: coverUrl('ui-ux-pro-max'),
  },
  {
    slug: 'remotion-best-practices', title: { zh: 'Remotion Best Practices', en: 'Remotion Best Practices' },
    kicker: { zh: '代码即视频', en: 'REACT VIDEO PIPELINES' },
    desc: { zh: '用 React 以编程方式制作视频的最佳实践：组件、时间轴、动画与渲染。', en: 'Programmatic video with React: composition, timeline, animation and render best practices.' },
    why: { zh: '当视频需要数据驱动、批量生成或版本化时，Remotion 比手工剪辑更可靠；这套技能把经验整理成 Agent 可直接遵循的规则。', en: 'When video is data-driven, generated in bulk or versioned, code beats manual editing. This skill packages the rules an agent needs.' },
    points: { zh: ['用组件与时间轴组织画面', '掌握插值与动画节奏', '处理渲染配置与性能'], en: ['Compose scenes with components and timelines', 'Use interpolation and pacing well', 'Handle render config and performance'] },
    author: 'Remotion', origin: 'atlas', repo: 'remotion-dev/skills', repoUrl: 'https://github.com/remotion-dev/skills',
    install: 'npx skills add remotion-dev/skills --skill remotion-best-practices', level: 2, step: 0 as never, principles: [],
    tags: ['Video', 'React', 'Motion'], cover: coverUrl('remotion-best-practices'),
  },
  {
    slug: 'hyperframes', title: { zh: 'HyperFrames', en: 'HyperFrames' },
    kicker: { zh: 'HTML → 视频', en: 'HTML → MOTION' },
    desc: { zh: '用 HTML 构建视频合成：动画、字幕、音频响应与场景转场。', en: 'Build video compositions in HTML with animation, captions, audio-reactive effects and transitions.' },
    why: { zh: '把熟悉的 HTML / CSS / JS 变成可渲染的视频画面，特别适合产品演示、数据动画与可编程的内容短片。', en: 'Turns everyday HTML, CSS and JS into rendered motion — ideal for product demos, data stories and programmatic clips.' },
    points: { zh: ['用 data-* 属性与 design.md 驱动画面', '支持字幕、音频响应与转场', '可渲染为 MP4 / WebM'], en: ['Drive frames with data-* attributes and design.md', 'Supports captions, audio reactions and transitions', 'Renders to MP4 and WebM'] },
    author: 'HeyGen', origin: 'atlas', repo: 'heygen-com/hyperframes', repoUrl: 'https://github.com/heygen-com/hyperframes',
    install: 'npx skills add heygen-com/hyperframes --skill hyperframes', level: 3, step: 0 as never, principles: [],
    tags: ['Video', 'HTML', 'Render'], cover: coverUrl('hyperframes'),
  },
  {
    slug: 'figma', title: { zh: 'Figma', en: 'Figma' },
    kicker: { zh: '设计上下文 → 代码', en: 'DESIGN CONTEXT → CODE' },
    desc: { zh: '读取 Figma 图层、设计与变量，把真实设计上下文带进实现。', en: 'Pull layers, tokens and design context from Figma directly into implementation.' },
    why: { zh: '让 Agent 不再靠截图猜设计：直接读取文件元数据、图层结构和设计令牌，减少实现与设计稿之间的偏差。', en: 'Stop making the agent guess from screenshots. Read file metadata, layer structure and tokens directly to close the design-to-code gap.' },
    points: { zh: ['读取图层结构与设计令牌', '把设计上下文带进代码生成', '需要 Figma 访问权限'], en: ['Reads layer structure and design tokens', 'Feeds real design context into code generation', 'Requires Figma access'] },
    author: 'OpenAI', origin: 'atlas', repo: 'openai/skills', repoUrl: 'https://github.com/openai/skills',
    install: 'npx skills add openai/skills --skill figma', level: 3, step: 0 as never, principles: [],
    tags: ['Figma', 'Design tokens', 'MCP'], cover: coverUrl('figma'),
  },
  {
    slug: 'shadcn', title: { zh: 'shadcn/ui', en: 'shadcn/ui' },
    kicker: { zh: '可组合的界面原语', en: 'COMPOSABLE PRIMITIVES' },
    desc: { zh: '官方 shadcn/ui 技能：检索、添加、组合、修复与调试组件。', en: 'Official shadcn/ui skill: find, add, compose, fix and debug components.' },
    why: { zh: '当界面需要快速落地又不想牺牲可控性，shadcn 的“复制进项目”模式非常合适；这个技能让 Agent 按最新 CLI 与模式工作。', en: 'When speed matters but control cannot be sacrificed, shadcn’s copy-in model shines. This skill keeps the agent on current CLI and patterns.' },
    points: { zh: ['管理组件添加与检索', '处理主题、样式与组合', '辅助定位和修复组件问题'], en: ['Manages adding and discovering components', 'Handles themes, styling and composition', 'Helps debug broken component setups'] },
    author: 'shadcn', origin: 'atlas', repo: 'shadcn-ui/ui', repoUrl: 'https://github.com/shadcn-ui/ui',
    install: 'npx skills add shadcn-ui/ui --skill shadcn', level: 2, step: 0 as never, principles: [],
    tags: ['React', 'Tailwind', 'Components'], cover: coverUrl('shadcn'),
  },
  {
    slug: 'canvas-design', title: { zh: 'Canvas Design', en: 'Canvas Design' },
    kicker: { zh: '海报与印刷艺术', en: 'POSTERS & PRINT ART' },
    desc: { zh: '用设计哲学创作海报、印刷品与静态视觉作品（PNG / PDF）。', en: 'Design posters, prints and static visual art as PNG or PDF through a design philosophy.' },
    why: { zh: '适合让 Agent 从零产出原创视觉作品，而不是拼贴素材；强调先建立设计概念，再落成构图、字体与色彩。', en: 'Lets the agent create original visual work from scratch rather than assembling clichés — concept first, then composition, type and color.' },
    points: { zh: ['先确立设计哲学与概念', '输出 PNG / PDF 静态作品', '避免复制现有艺术家风格'], en: ['Establish a design philosophy first', 'Outputs PNG or PDF artifacts', 'Avoids copying existing artists’ styles'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill canvas-design', level: 2, step: 0 as never, principles: [],
    tags: ['Poster', 'Graphic design', 'PDF'], cover: coverUrl('canvas-design'),
  },
  {
    slug: 'algorithmic-art', title: { zh: 'Algorithmic Art', en: 'Algorithmic Art' },
    kicker: { zh: '种子驱动的生成艺术', en: 'SEEDED GENERATIVE SYSTEMS' },
    desc: { zh: '用 p5.js 与种子随机性创作可复现的算法艺术。', en: 'Create reproducible generative art with p5.js and seeded randomness.' },
    why: { zh: '当视觉需要“活”的随机性又必须可复现时，种子随机 + 参数化构图是可靠答案；这个技能把流程写成了可执行步骤。', en: 'When visuals need living randomness that is still reproducible, seeded parameters are the answer — this skill makes the process repeatable.' },
    points: { zh: ['使用种子随机保证可复现', '用 p5.js 构建生成式构图', '通过参数探索不同视觉结果'], en: ['Uses seeded randomness for repeatable outputs', 'Builds generative compositions with p5.js', 'Explores variants through parameters'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill algorithmic-art', level: 2, step: 0 as never, principles: [],
    tags: ['Generative', 'p5.js', 'Creative code'], cover: coverUrl('algorithmic-art'),
  },
  {
    slug: 'theme-factory', title: { zh: 'Theme Factory', en: 'Theme Factory' },
    kicker: { zh: '完整视觉主题', en: 'COHESIVE VISUAL THEMES' },
    desc: { zh: '为幻灯片、文档、报告与落地页快速套上一套完整、统一的视觉主题。', en: 'Apply a complete, coherent visual theme to slides, docs, reports and landing pages.' },
    why: { zh: '内容做得不错但视觉散乱？Theme Factory 用统一的色板、字体与组件风格，把一组产物的观感一次拉齐。', en: 'Good content, scattered visuals? Theme Factory aligns a whole set of artifacts with one palette, type pairing and component style.' },
    points: { zh: ['成套的色板与字体搭配', '适配幻灯片、文档与网页', '统一组件的视觉语言'], en: ['Paired palettes and type systems', 'Works across slides, docs and pages', 'Unifies component styling'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill theme-factory', level: 2, step: 0 as never, principles: [],
    tags: ['Theme', 'Palette', 'Typography'], cover: coverUrl('theme-factory'),
  },
  {
    slug: 'brand-guidelines', title: { zh: 'Brand Guidelines', en: 'Brand Guidelines' },
    kicker: { zh: '品牌识别系统', en: 'IDENTITY SYSTEMS' },
    desc: { zh: '把品牌色、字体与语气固化成可执行规范，让所有产出保持同一张脸。', en: 'Turn brand colors, type and voice into rules every artifact can follow.' },
    why: { zh: '品牌一致性最怕“每次重新发挥”。这套规范让 Agent 在生成幻灯片、页面或图文时自动对齐品牌资产。', en: 'Brand consistency dies when every artifact improvises. This skill keeps agents on-brand across slides, pages and visuals.' },
    points: { zh: ['固定品牌色与排版层级', '统一语气与视觉元素', '应用到多种内容产物'], en: ['Fixes brand colors and type hierarchy', 'Aligns voice and visual elements', 'Applies across many artifact types'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill brand-guidelines', level: 1, step: 0 as never, principles: [],
    tags: ['Brand', 'Identity', 'Guidelines'], cover: coverUrl('brand-guidelines'),
  },
  {
    slug: 'emil-design-eng', title: { zh: 'Emil Design Engineering', en: 'Emil Design Engineering' },
    kicker: { zh: '让界面“手感对”的细节', en: 'MICRO-INTERACTION CRAFT' },
    desc: { zh: 'Emil Kowalski 的设计工程哲学：组件、动效与那些让软件感觉“对”的隐形细节。', en: 'Emil Kowalski’s philosophy on UI polish, component design and the invisible details that make software feel right.' },
    why: { zh: '功能和竞品差不多时，决定体验高低的是过渡曲线、按压反馈、层次与节奏。这套技能把这些“只可意会”的判断写成了可执行原则。', en: 'When features tie, feel decides. This skill turns easing, press feedback, hierarchy and rhythm — the “you know it when you feel it” parts — into usable principles.' },
    points: { zh: ['打磨交互反馈与动效节奏', '优化组件触感与状态过渡', '用工程细节提升整体质感'], en: ['Refines interaction feedback and motion pacing', 'Improves component feel and state transitions', 'Raises perceived quality through engineering detail'] },
    author: 'Emil Kowalski', origin: 'atlas', repo: 'emilkowalski/skills', repoUrl: 'https://github.com/emilkowalski/skills',
    install: 'npx skills add emilkowalski/skills --skill emil-design-eng', level: 2, step: 0 as never, principles: [],
    tags: ['Micro-interactions', 'Polish', 'Motion'], cover: coverUrl('emil-design-eng'),
  },
  {
    slug: 'impeccable', title: { zh: 'Impeccable', en: 'Impeccable' },
    kicker: { zh: '打磨到无可挑剔', en: 'POLISH UNTIL IT FEELS RIGHT' },
    desc: { zh: '从构思、构建到审计、打磨的生产级前端设计迭代流程。', en: 'A production-grade design loop from concept and build to audit and final polish.' },
    why: { zh: '不是一次性生成，而是像设计师一样多轮迭代：先出方向、再评审、再收敛。适合对完成度要求高的页面和组件。', en: 'Not one-shot generation — a designer-like loop: explore direction, critique, then converge. Built for high-finish pages and components.' },
    points: { zh: ['支持构建、评审、审计与收敛', '覆盖动效、配色与字体排版', '把“再打磨一轮”变成流程'], en: ['Supports build, critique, audit and convergence passes', 'Covers motion, color and typography', 'Makes “one more polish pass” a workflow'] },
    author: 'Paul Bakaus', origin: 'atlas', repo: 'pbakaus/impeccable', repoUrl: 'https://github.com/pbakaus/impeccable',
    install: 'npx impeccable install', level: 2, step: 0 as never, principles: [],
    tags: ['Design loop', 'Audit', 'Polish'], cover: coverUrl('impeccable'),
  },
  {
    slug: 'animate', title: { zh: 'Animate', en: 'Animate' },
    kicker: { zh: '决定手感对不对的顺序', en: 'MOTION DECISION ORDER' },
    desc: { zh: '从零构建动画：按决定“手感对不对”的正确顺序做选择。', en: 'Build an animation from scratch, making decisions in the order that determines whether it feels right.' },
    why: { zh: '多数动画不好看，不是曲线没调好，而是顺序错了。Animate 先问“该不该动、动什么、何时动”，再进入实现细节。', en: 'Most weak animation is not a curve problem — it is an order-of-decisions problem. Animate settles should-it-move, what-moves and when before implementation.' },
    points: { zh: ['先做该不该动、动什么的判断', '再选择缓动与时间参数', '避免装饰性、干扰性的动效'], en: ['Decide should-it-move and what-moves first', 'Then tune easing and timing', 'Avoids decorative, distracting motion'] },
    author: 'Emil Kowalski', origin: 'atlas', repo: 'emilkowalski/skills', repoUrl: 'https://github.com/emilkowalski/skills',
    install: 'npx skills add emilkowalski/skills --skill animate', level: 2, step: 0 as never, principles: [],
    tags: ['Animation', 'Easing', 'UX'], cover: coverUrl('animate'),
  },
  {
    slug: 'web-design-guidelines', title: { zh: 'Web Design Guidelines', en: 'Web Design Guidelines' },
    kicker: { zh: '界面审查清单', en: 'UI REVIEW CHECKLIST' },
    desc: { zh: '按 Vercel Web 界面规范审查 UI 代码与可访问性，定位到具体文件行号。', en: 'Review UI code against Vercel’s web interface guidelines and accessibility, down to file and line.' },
    why: { zh: '把“看起来还行”变成可验证的检查：对比度、焦点态、间距、语义化与交互一致性，并直接给出可修改的定位。', en: 'Turns “looks fine” into verifiable checks: contrast, focus states, spacing, semantics and interaction consistency — with exact locations.' },
    points: { zh: ['审查设计一致性与无障碍', '输出具体文件与行号', '适合上线前做一次系统检查'], en: ['Checks consistency and accessibility', 'Reports exact files and lines', 'Great as a pre-ship audit'] },
    author: 'Vercel Labs', origin: 'atlas', repo: 'vercel-labs/agent-skills', repoUrl: 'https://github.com/vercel-labs/agent-skills',
    install: 'npx skills add vercel-labs/agent-skills --skill web-design-guidelines', level: 1, step: 0 as never, principles: [],
    tags: ['Accessibility', 'Review', 'UI'], cover: coverUrl('web-design-guidelines'),
  },
  {
    slug: 'web-artifacts-builder', title: { zh: 'Web Artifacts Builder', en: 'Web Artifacts Builder' },
    kicker: { zh: '多组件工件', en: 'MULTI-COMPONENT APPS' },
    desc: { zh: '用现代前端技术栈构建复杂、多组件的 HTML 工件。', en: 'Build elaborate, multi-component HTML artifacts with a modern frontend stack.' },
    why: { zh: '需要一次交付一个可交互的小型应用或演示页时，它把 React、Tailwind、shadcn/ui 与打包流程整理成了可复用套路。', en: 'When the deliverable is an interactive mini-app or demo in one shot, it packages React, Tailwind, shadcn/ui and bundling into a repeatable playbook.' },
    points: { zh: ['使用 React + Tailwind + shadcn/ui', '组织多组件与状态', '产出可直接预览的 HTML 工件'], en: ['Uses React, Tailwind and shadcn/ui', 'Organizes multi-component state', 'Ships previewable HTML artifacts'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill web-artifacts-builder', level: 2, step: 0 as never, principles: [],
    tags: ['React', 'Artifacts', 'HTML'], cover: coverUrl('web-artifacts-builder'),
  },
  {
    slug: 'vercel-react-best-practices', title: { zh: 'React Best Practices', en: 'React Best Practices' },
    kicker: { zh: '70 条性能规则', en: '70 PERFORMANCE RULES' },
    desc: { zh: '按影响程度排序的 70 条 React / Next.js 性能最佳实践。', en: '70 React and Next.js performance rules, ordered by impact.' },
    why: { zh: '不是泛泛的“优化建议”，而是按收益排序的检查表：先修渲染瀑布与包体积，再处理细枝末节。', en: 'Not generic “optimize later” advice — a ranked checklist: fix render waterfalls and bundle size first, micro-tuning last.' },
    points: { zh: ['覆盖渲染、数据获取与打包体积', '按影响排序，先修大头', '适合 Code Review 与性能体检'], en: ['Covers rendering, data fetching and bundle size', 'Ranked by impact', 'Great for review and performance audits'] },
    author: 'Vercel Labs', origin: 'atlas', repo: 'vercel-labs/agent-skills', repoUrl: 'https://github.com/vercel-labs/agent-skills',
    install: 'npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices', level: 1, step: 0 as never, principles: [],
    tags: ['React', 'Next.js', 'Performance'], cover: coverUrl('vercel-react-best-practices'),
  },
  {
    slug: 'agent-browser', title: { zh: 'Agent Browser', en: 'Agent Browser' },
    kicker: { zh: '持久浏览器会话', en: 'PERSISTENT BROWSER SESSIONS' },
    desc: { zh: '给 Agent 用的快速浏览器自动化，在连续命令之间保持会话状态。', en: 'Fast, persistent browser automation for agents that keeps session state across commands.' },
    why: { zh: '验证、抓取和研究都绕不开浏览器。agent-browser 让登录态与页面上下文可以复用，避免每个命令都重新启动。', en: 'Verification, scraping and research all need a browser. agent-browser keeps login state and page context alive instead of cold-starting every command.' },
    points: { zh: ['跨命令保持会话与登录态', '支持导航、交互与内容提取', '适合接入验证流程与自动化任务'], en: ['Keeps sessions and logins across commands', 'Supports navigation, interaction and extraction', 'Fits verification flows and automation tasks'] },
    author: 'Vercel Labs', origin: 'atlas', repo: 'vercel-labs/agent-browser', repoUrl: 'https://github.com/vercel-labs/agent-browser',
    install: 'npx skills add vercel-labs/agent-browser --skill agent-browser', level: 3, step: 0 as never, principles: [],
    tags: ['Browser', 'Automation', 'CLI'], cover: coverUrl('agent-browser'),
  },
  {
    slug: 'skill-creator', title: { zh: 'Skill Creator', en: 'Skill Creator' },
    kicker: { zh: '评估并迭代技能', en: 'EVALUATE & ITERATE SKILLS' },
    desc: { zh: '创建、测试并迭代优化 Agent Skill，支持结构化评估与基准测试。', en: 'Create, test and iterate on agent skills with structured evals and benchmarks.' },
    why: { zh: '写好一个 Skill 不难，难的是验证它真的让 Agent 表现更好。Skill Creator 把“定义—评估—对比—改进”变成可重复流程。', en: 'Writing a skill is easy; proving it helps is not. Skill Creator makes define → evaluate → compare → improve repeatable.' },
    points: { zh: ['生成结构化的 SKILL.md 与资源', '设计评估与基准对比', '根据失败样例持续迭代'], en: ['Generates structured SKILL.md and resources', 'Designs evals and benchmark comparisons', 'Iterates from failure cases'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill skill-creator', level: 2, step: 0 as never, principles: [],
    tags: ['Meta-skill', 'Evals', 'SKILL.md'], cover: coverUrl('skill-creator'),
  },
  {
    slug: 'mcp-builder', title: { zh: 'MCP Builder', en: 'MCP Builder' },
    kicker: { zh: '把工具交给 Agent', en: 'TOOLS FOR AGENTS' },
    desc: { zh: '把外部 API 接成高质量 MCP 服务器的官方指南。', en: 'The official guide to turning external APIs into high-quality MCP servers.' },
    why: { zh: '当 Agent 需要稳定调用外部系统，MCP 是通用接口。这个技能覆盖资源、提示词与工具的建模、鉴权和错误语义。', en: 'When agents need reliable access to external systems, MCP is the interface. This skill covers resources, prompts, tools, auth and error semantics.' },
    points: { zh: ['设计资源、提示词与工具', '处理认证、限流与错误', '提供测试与调试建议'], en: ['Designs resources, prompts and tools', 'Handles auth, limits and errors', 'Includes testing and debugging guidance'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill mcp-builder', level: 2, step: 0 as never, principles: [],
    tags: ['MCP', 'API', 'Server'], cover: coverUrl('mcp-builder'),
  },
  {
    slug: 'find-skills', title: { zh: 'Find Skills', en: 'Find Skills' },
    kicker: { zh: '技能发现 CLI', en: 'SKILL DISCOVERY CLI' },
    desc: { zh: '从开放生态中搜索、比较并安装适合当前任务的技能。', en: 'Search, compare and install skills from the open ecosystem for the task at hand.' },
    why: { zh: '技能生态越来越大，“知道该装什么”本身成了能力。find-skills 让 Agent 按需发现并安装扩展，而不是一次塞满上下文。', en: 'As the ecosystem grows, knowing what to install is its own skill. find-skills lets the agent discover and install extensions on demand instead of stuffing context.' },
    points: { zh: ['按任务关键词搜索技能', '比较候选项并安装', '按需扩展 Agent 能力'], en: ['Searches by task keywords', 'Compares candidates and installs', 'Extends agent capabilities on demand'] },
    author: 'Vercel Labs', origin: 'atlas', repo: 'vercel-labs/skills', repoUrl: 'https://github.com/vercel-labs/skills',
    install: 'npx skills add vercel-labs/skills --skill find-skills', level: 3, step: 0 as never, principles: [],
    tags: ['Discovery', 'CLI', 'Meta-skill'], cover: coverUrl('find-skills'),
  },
  {
    slug: 'claude-seo', title: { zh: 'Claude SEO', en: 'Claude SEO' },
    kicker: { zh: '增长工具箱', en: 'GROWTH ENGINE' },
    desc: { zh: '30 个子技能 + 20 个专家代理，覆盖技术 SEO、内容质量、Schema 与 AI 搜索。', en: '30 sub-skills and 20 specialist agents across technical SEO, content quality, schema and AI search.' },
    why: { zh: '不是单点检查，而是一支可编排的 SEO 小队：从抓取与索引，到内容、外链、国际化与电商 SEO 都能分工处理。', en: 'Not a single checklist — an orchestrated SEO team covering crawling, indexing, content, links, international and e-commerce SEO.' },
    points: { zh: ['多子技能与专家代理编排', '覆盖技术 SEO、内容与 AI 搜索', '适合中大型站点的系统优化'], en: ['Orchestrates multiple sub-skills and specialist agents', 'Covers technical SEO, content and AI search', 'Built for systematic work on larger sites'] },
    author: 'Daniel Agrici', origin: 'atlas', repo: 'AgriciDaniel/claude-seo', repoUrl: 'https://github.com/AgriciDaniel/claude-seo',
    install: 'npx skills add AgriciDaniel/claude-seo', level: 4, step: 0 as never, principles: [],
    tags: ['SEO', 'Growth', 'Multi-agent'], cover: coverUrl('claude-seo'),
  },
  {
    slug: 'copywriting', title: { zh: 'Copywriting', en: 'Copywriting' },
    kicker: { zh: '让人行动的文案', en: 'WORDS THAT CONVERT' },
    desc: { zh: '用 AIDA、PAS、FAB 等框架写落地页、邮件、广告与销售页文案。', en: 'Persuasive copy for landing pages, emails, ads and sales pages using AIDA, PAS and FAB.' },
    why: { zh: '文案不是“写得漂亮”，而是把价值、证据与行动路径排对顺序。这个技能把经典转化框架变成可执行步骤。', en: 'Copy is not pretty prose — it is value, proof and next step in the right order. This skill turns classic conversion frameworks into steps.' },
    points: { zh: ['标题、卖点与 CTA 的成组产出', '处理异议与情感触发', '支持 A/B 测试的变体'], en: ['Produces headlines, value props and CTAs together', 'Handles objections and emotional triggers', 'Generates variants for A/B tests'] },
    author: 'Corey Haines', origin: 'atlas', repo: 'coreyhaines31/marketingskills', repoUrl: 'https://github.com/coreyhaines31/marketingskills',
    install: 'npx skills add coreyhaines31/marketingskills --skill copywriting', level: 2, step: 0 as never, principles: [],
    tags: ['Copywriting', 'CRO', 'Marketing'], cover: coverUrl('copywriting'),
  },
  {
    slug: 'deep-research', title: { zh: 'Deep Research', en: 'Deep Research' },
    kicker: { zh: '可溯源的研究报告', en: 'SOURCE-TRACED REPORTS' },
    desc: { zh: '生成可复用、可溯源的研究报告，保留证据与来源链。', en: 'Produce reusable, source-traced research reports that preserve evidence and citations.' },
    why: { zh: '研究最怕“看起来有道理”。Deep Research 要求每个结论都能回到原始来源，并把研究过程整理成可复用资产。', en: 'Research fails when it merely sounds plausible. Deep Research ties every claim to a source and turns the process into a reusable asset.' },
    points: { zh: ['保留引用与原始证据链', '组织多来源与多轮检索', '产出结构化、可复用的报告'], en: ['Keeps citations and evidence chains', 'Coordinates multiple sources and passes', 'Outputs structured, reusable reports'] },
    author: 'sanjay3290', origin: 'atlas', repo: 'sanjay3290/ai-skills', repoUrl: 'https://github.com/sanjay3290/ai-skills',
    install: 'npx skills add sanjay3290/ai-skills --skill deep-research', level: 3, step: 0 as never, principles: [],
    tags: ['Research', 'Citations', 'Reports'], cover: coverUrl('deep-research'),
  },
  {
    slug: 'docx', title: { zh: 'DOCX', en: 'DOCX' },
    kicker: { zh: 'Word 文档，全流程', en: 'WORD DOCUMENTS, EDITED' },
    desc: { zh: '创建、编辑、审阅 Word 文档：修订、批注、格式保留与文本提取。', en: 'Create, edit and review Word files: tracked changes, comments, formatting and extraction.' },
    why: { zh: 'Anthropic 官方文档技能，能正确处理 OOXML 里的修订、批注与样式，而不是把 Word 当成纯文本。', en: 'Anthropic’s official document skill handles tracked changes, comments and styles inside OOXML instead of treating Word as plain text.' },
    points: { zh: ['创建与修改 .docx', '处理修订、批注与格式', '提取文本并保留结构'], en: ['Creates and edits .docx files', 'Handles tracked changes, comments and styles', 'Extracts text while keeping structure'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill docx', level: 3, step: 0 as never, principles: [],
    tags: ['DOCX', 'OOXML', 'Documents'], cover: coverUrl('docx'),
  },
  {
    slug: 'pptx', title: { zh: 'PPTX', en: 'PPTX' },
    kicker: { zh: '版式、模板与故事', en: 'SLIDES & STORY' },
    desc: { zh: '创建、编辑与分析 PowerPoint 演示文稿，支持版式与模板。', en: 'Create, edit and analyze PowerPoint decks with layouts, templates and speaker notes.' },
    why: { zh: '把“能生成 slides”升级为“能交付可用的演示文稿”：统一版式、控制层级、保留模板，并支持读取现有 deck。', en: 'Moves from “it made slides” to “a deck you can present”: consistent layouts, hierarchy, templates and reading existing decks.' },
    points: { zh: ['创建与编辑 .pptx', '支持模板、版式与图表', '可读取并分析现有演示文稿'], en: ['Creates and edits .pptx files', 'Supports templates, layouts and charts', 'Reads and analyzes existing decks'] },
    author: 'Anthropic', origin: 'atlas', repo: 'anthropics/skills', repoUrl: 'https://github.com/anthropics/skills',
    install: 'npx skills add anthropics/skills --skill pptx', level: 3, step: 0 as never, principles: [],
    tags: ['Slides', 'Presentation', 'OOXML'], cover: coverUrl('pptx'),
  },
]

const COL_BY_SLUG: Record<string, Collection> = {
  'frontend-design': 'design', 'taste-skill': 'design', 'ui-ux-pro-max': 'design', 'remotion-best-practices': 'design',
  hyperframes: 'design', figma: 'design', 'canvas-design': 'design', 'algorithmic-art': 'design',
  'theme-factory': 'design', 'brand-guidelines': 'design', 'emil-design-eng': 'design', impeccable: 'design', animate: 'design',
  shadcn: 'web', 'web-design-guidelines': 'web', 'web-artifacts-builder': 'web', 'vercel-react-best-practices': 'web',
  'agent-browser': 'agent', 'skill-creator': 'agent', 'mcp-builder': 'agent', 'find-skills': 'agent',
  'claude-seo': 'content', copywriting: 'content', 'deep-research': 'content', docx: 'content', pptx: 'content',
}

export const PICKS: SkillItem[] = picks.map((p) => {
  const { step: _step, ...rest } = p
  void _step
  return {
    ...rest,
    collection: COL_BY_SLUG[p.slug] || 'design',
    core: false,
  }
})

export const GALLERY: SkillItem[] = [...CORE, ...PICKS]

/* Extras: every remaining skill in both repositories, each with its own cover */
interface ExtraRaw { name: string; slug: string; desc: string; origin: 'matt' | 'pstack'; dir: string; install: string; cover: string }
interface ExtraLoc {
  titleZh: string
  titleEn: string
  descZh: string
  descEn: string
  whyZh: string
  whyEn: string
  pointsZh: string[]
  pointsEn: string[]
  tagsZh: string[]
  tagsEn: string[]
}
const EXTRA_LOC = extraI18n as Record<string, ExtraLoc>

export const EXTRA: SkillItem[] = (extraRaw as ExtraRaw[]).map((e) => {
  const isMatt = e.origin === 'matt'
  const loc = EXTRA_LOC[e.slug]
  return {
    slug: e.slug,
    title: { zh: loc?.titleZh || e.name, en: loc?.titleEn || e.name },
    kicker: {
      zh: isMatt ? 'Matt Pocock · mattpocock/skills' : '土豆姐 Lauren Tan · pstack',
      en: isMatt ? 'Matt Pocock · mattpocock/skills' : 'Lauren Tan · pstack',
    },
    desc: { zh: loc?.descZh || e.desc, en: loc?.descEn || e.desc },
    why: {
      zh:
        loc?.whyZh ||
        (isMatt ? '来自 Matt Pocock 的 mattpocock/skills 仓库的原仓库技能。' : '来自土豆姐（Lauren Tan）pstack 仓库的原仓库技能。'),
      en:
        loc?.whyEn ||
        (isMatt ? 'An original skill from Matt Pocock’s mattpocock/skills repository.' : 'An original skill from Lauren Tan’s pstack repository.'),
    },
    points: { zh: loc?.pointsZh || [], en: loc?.pointsEn || [] },
    author: isMatt ? 'Matt Pocock' : 'Lauren Tan（土豆姐）',
    origin: e.origin,
    repo: e.origin === 'matt' ? 'mattpocock/skills' : 'backnotprop/pstack',
    repoUrl: e.origin === 'matt' ? 'https://github.com/mattpocock/skills' : 'https://github.com/backnotprop/pstack',
    install: e.install,
    collection: 'index',
    tags: loc?.tagsZh || [isMatt ? 'Matt Pocock' : 'pstack'],
    tagsEn: loc?.tagsEn || [isMatt ? 'Matt Pocock' : 'pstack'],
    cover: `${BASE}covers/${e.slug}.svg`,
    isExtra: true,
  }
})

export const ALL_SKILLS: SkillItem[] = [...GALLERY, ...EXTRA]
export const SKILL_BY_SLUG: Record<string, SkillItem> = Object.fromEntries(ALL_SKILLS.map((s) => [s.slug, s]))

export const ORIGINS: Record<string, { name: Bi; role: Bi; repo: string; url: string; stars: string; count: number; note: Bi; accent: string }> = {
  matt: {
    name: { zh: 'Matt Pocock', en: 'Matt Pocock' },
    role: { zh: 'Total TypeScript 创作者 · AI 编程工作流', en: 'Creator of Total TypeScript · AI coding workflows' },
    repo: 'mattpocock/skills', url: 'https://github.com/mattpocock/skills', stars: '357,850', count: 39, accent: '#6c8bff',
    note: { zh: '“Skills for Real Engineers”——把 .agents 目录里的工程技能直接开源，从追问、spec、ticket 到 TDD、交接与复盘一整套。', en: '“Skills for Real Engineers” — his actual .agents directory, open-sourced: grilling, specs, tickets, TDD, handoff and retros.' },
  },
  pstack: {
    name: { zh: '土豆姐 Lauren Tan', en: 'Lauren Tan · poteto' },
    role: { zh: '前 React 核心开发者 · SpaceX Grok Bot 工程师', en: 'Former React core team · engineer on Grok Bot at SpaceX' },
    repo: 'backnotprop/pstack · cursor/plugins', url: 'https://github.com/backnotprop/pstack', stars: '27,891', count: 60, accent: '#ff9a7a',
    note: { zh: 'pstack 以“严谨的 AI 辅助工程”为核心：先验证、五层约束、把纠错写进结构，以及一套让 Agent 更可靠的工程原则。独立镜像为 backnotprop/pstack，上游位于 cursor/plugins。', en: 'pstack is rigorous AI-assisted engineering: verification first, five layers of constraints, corrections encoded in structure, and a set of principles that make agents dependable. Standalone mirror at backnotprop/pstack.' },
  },
}

export function pickText<T extends { zh: string | string[]; en: string | string[] }>(b: T, lang: Lang): T[Lang] {
  return b[lang]
}
