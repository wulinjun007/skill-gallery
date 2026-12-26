export type Lang = 'zh' | 'en'
export type Origin = 'matt' | 'pstack' | 'both' | 'atlas'
export type Collection = 'method' | 'design' | 'web' | 'agent' | 'content' | 'index'
export type Theme = 'dark' | 'light'

export interface Bi {
  zh: string
  en: string
}

export interface BiList {
  zh: string[]
  en: string[]
}

export interface SkillItem {
  slug: string
  title: Bi
  /** Short phrase under the title: workflow step for core skills, tagline for picks */
  kicker: Bi
  desc: Bi
  why: Bi
  points: BiList
  author: string
  origin: Origin
  repo: string
  repoUrl: string
  install: string
  level?: 1 | 2 | 3 | 4 | 5
  collection: Collection
  step?: 1 | 2 | 3 | 4 | 5
  principles?: number[]
  tags: string[]
  tagsEn?: string[]
  cover: string
  core?: boolean
  featured?: boolean
  stars?: string
  isExtra?: boolean
}
