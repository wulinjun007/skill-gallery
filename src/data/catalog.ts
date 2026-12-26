import type { Lang } from '../types'

const BASE = import.meta.env.BASE_URL || '/'

export interface CatalogSkill {
  id: string
  n: string
  t: string
  tz?: string | null
  a?: string | null
  d?: string | null
  dz?: string | null
  c: string
  lv: number
  s: string[]
  i?: string | null
  u?: string | null
  p?: number | null
  pk?: string | null
  tg?: string[]
  pl?: string[]
  l?: string | null
  ver?: string | null
  f?: number
}

export interface CatalogFile {
  meta: {
    generatedAt: string
    total: number
    featured: number
    categories: { key: string; en: string; count: number }[]
    sources: { code: string; count: number }[]
    levels: { level: number; count: number }[]
  }
  skills: CatalogSkill[]
}

export const CATALOG_URL = `${BASE}data/catalog.json`
export const categoryCover = (key: string) => `${BASE}covers/categories/${key}.svg`

export const CAT_LABEL: Record<string, { zh: string; en: string }> = {
  design: { zh: '设计与创意', en: 'Design & Creative' },
  web: { zh: '前端与 Web', en: 'Web & Frontend' },
  code: { zh: '编程与开发工具', en: 'Code & Dev Tools' },
  ai: { zh: 'AI 与智能体', en: 'AI & Agents' },
  automation: { zh: '自动化与效率', en: 'Automation & Productivity' },
  content: { zh: '内容与营销', en: 'Content & Marketing' },
  docs: { zh: '文档与办公', en: 'Docs & Office' },
  data: { zh: '数据与分析', en: 'Data & Analytics' },
  research: { zh: '研究与学习', en: 'Research & Learning' },
  security: { zh: '安全与测试', en: 'Security & Testing' },
  devops: { zh: '运维与云', en: 'DevOps & Cloud' },
  mobile: { zh: '移动与桌面', en: 'Mobile & Desktop' },
  business: { zh: '商业与金融', en: 'Business & Finance' },
  life: { zh: '生活与娱乐', en: 'Lifestyle & Fun' },
}

export const CAT_ORDER = Object.keys(CAT_LABEL)

export function catLabel(key: string, lang: Lang): string {
  return CAT_LABEL[key]?.[lang] || key
}

export interface SourceMeta {
  code: string
  name: string
  host: string
  url: string
}

/** The 24 public catalogs SkillAtlas aggregates (mirrors the SkillAtlas sources list). */
export const CATALOG_SOURCES: SourceMeta[] = [
  { code: 'ask', name: 'Agent-Skills.md', host: 'agent-skills.md', url: 'https://agent-skills.md/' },
  { code: 'och', name: 'OpenClaw Skills 大全', host: 'openclawhand.com', url: 'https://openclawhand.com/' },
  { code: 'ait', name: 'AI Templates', host: 'aitmpl.com', url: 'https://www.aitmpl.com/skills/' },
  { code: 'skh', name: 'SkillHub', host: 'skillhub.cn', url: 'https://skillhub.cn/skills?sortBy=stars' },
  { code: 'qxh', name: '莘禾 AI Skill 技能库', host: 'qixinhe.top', url: 'https://qixinhe.top/skills' },
  { code: 'mkm', name: 'MCP Market · Skills', host: 'mcpmarket.com', url: 'https://mcpmarket.com/zh/tools/skills/all' },
  { code: 'ags', name: 'AgenticSkills', host: 'agenticskills.io', url: 'https://agenticskills.io/' },
  { code: 'sks', name: 'skills.sh', host: 'skills.sh', url: 'https://www.skills.sh/' },
  { code: 'anb', name: 'anbeime/skill', host: 'github.com/anbeime/skill', url: 'https://github.com/anbeime/skill' },
  { code: 'cca', name: 'Skills 中文站', host: 'cc-ai.cn', url: 'https://www.cc-ai.cn/skills-cn/frontend/' },
  { code: '100', name: '100 Skills', host: '100skills.net', url: 'https://100skills.net/' },
  { code: 'mcp', name: 'MCP.so · Skills', host: 'mcp.so', url: 'https://mcp.so/zh/skills' },
  { code: 'agsh', name: 'agentskill.sh', host: 'agentskill.sh', url: 'https://agentskill.sh/' },
  { code: 'ais', name: 'AI Skills', host: 'ai-skills.ai', url: 'https://ai-skills.ai/zh' },
  { code: 'clm', name: 'Claude Marketplaces', host: 'claudemarketplaces.com', url: 'https://claudemarketplaces.com/' },
  { code: 'lts', name: 'liteskill', host: 'liteskill.cn', url: 'https://www.liteskill.cn/' },
  { code: 'skm', name: 'SKILLSMK', host: 'skillsmk.com', url: 'https://skillsmk.com/zh/' },
  { code: 'cks', name: 'clawskills.sh', host: 'clawskills.sh', url: 'https://clawskills.sh/' },
  { code: 'ofs', name: 'officialskills.sh', host: 'officialskills.sh', url: 'https://officialskills.sh/' },
  { code: 'smd', name: 'SkillMD', host: 'skillmd.com', url: 'https://skillmd.com/' },
  { code: 'aas', name: 'Awesome Agent Skills', host: 'github.com/MertGedik35', url: 'https://github.com/MertGedik35/awesome-agent-skills' },
  { code: 'fss', name: 'Full Stack Skills', host: 'github.com/partme-ai', url: 'https://github.com/partme-ai/full-stack-skills' },
  { code: 'clh', name: 'ClawHub', host: 'clawhub.ai', url: 'https://clawhub.ai/skills' },
  { code: 'csk', name: 'ClaudSkills', host: 'claudskills.com', url: 'https://claudskills.com/' },
]

export const SOURCE_BY_CODE: Record<string, SourceMeta> = Object.fromEntries(CATALOG_SOURCES.map((s) => [s.code, s]))

export function catTitle(s: CatalogSkill, lang: Lang): string {
  if (lang === 'zh' && s.tz && s.tz.trim()) return s.tz.trim()
  return s.t
}

export function catDesc(s: CatalogSkill, lang: Lang): string {
  if (lang === 'zh') return (s.dz && s.dz.trim()) || (s.d && s.d.trim()) || ''
  return (s.d && s.d.trim()) || (s.dz && s.dz.trim()) || ''
}

export function catHasZh(s: CatalogSkill): boolean {
  return Boolean(s.dz && s.dz.trim())
}

export function formatCompact(n: number | null | undefined): string {
  if (!n || n <= 0) return '0'
  if (n >= 1_000_000) {
    const v = n / 1_000_000
    return `${v >= 100 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, '')}M`
  }
  if (n >= 1_000) {
    const v = n / 1_000
    return `${v >= 100 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, '')}K`
  }
  return String(n)
}

export function formatFull(n: number | null | undefined): string {
  return (n || 0).toLocaleString('en-US')
}

export function popLabel(kind: string | null | undefined, lang: Lang): string {
  if (kind === 'installs') return lang === 'zh' ? '安装量' : 'installs'
  if (kind === 'stars') return lang === 'zh' ? 'Stars' : 'stars'
  if (kind === 'downloads') return lang === 'zh' ? '下载量' : 'downloads'
  return lang === 'zh' ? '热度' : 'heat'
}

export function parseCatalogHash(hash: string): string | null {
  const m = hash.match(/^#\/catalog\/([a-z0-9-]+)\/?$/i)
  return m ? m[1].toLowerCase() : null
}

let cache: Promise<CatalogFile> | null = null

export function loadCatalog(): Promise<CatalogFile> {
  if (!cache) {
    cache = fetch(CATALOG_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`catalog request failed: ${r.status}`)
        return r.json() as Promise<CatalogFile>
      })
      .catch((err) => {
        cache = null
        throw err
      })
  }
  return cache
}
