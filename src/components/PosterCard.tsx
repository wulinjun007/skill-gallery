import type { CSSProperties, PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { LEVEL_INFO, ORIGIN_LABEL, pickText } from '../data/gallery'
import { cx } from '../lib'
import type { Lang, SkillItem } from '../types'

interface Props {
  skill: SkillItem
  lang: Lang
  index: number
  openLabel: string
  onOpen: (slug: string) => void
  delay?: number
  compact?: boolean
  unsaved?: boolean
}

export function originKey(s: SkillItem): 'matt' | 'pstack' | 'atlas' | 'both' {
  return s.origin
}

export function glowMove(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export function PosterCard({ skill, lang, index, openLabel, onOpen, delay = 0, compact = false }: Props) {
  const lv = skill.level ? LEVEL_INFO[skill.level] : null
  const title = pickText(skill.title, lang)
  const desc = pickText(skill.desc, lang)
  const origin = ORIGIN_LABEL[skill.origin]
  const originShort = skill.origin === 'matt' ? 'Matt' : skill.origin === 'pstack' ? 'pstack' : skill.origin === 'both' ? 'Matt × pstack' : lang === 'zh' ? 'Atlas' : 'Atlas pick'
  const tags = lang === 'en' && skill.tagsEn?.length ? skill.tagsEn : skill.tags

  return (
    <article
      className={cx('poster-card', compact && 'poster-card--compact', `origin-${skill.origin}`)}
      data-reveal
      style={{ '--d': `${delay}ms` } as CSSProperties}
      onPointerMove={glowMove}
      onClick={() => onOpen(skill.slug)}
    >
      <button
        type="button"
        className="poster-card__cover"
        onClick={(e) => {
          e.stopPropagation()
          onOpen(skill.slug)
        }}
        aria-label={`${openLabel}: ${title}`}
      >
        <img src={skill.cover} alt={title} loading="lazy" decoding="async" />
        {lv && skill.level ? (
          <span className="poster-card__level" style={{ '--lv': lv.color } as CSSProperties}>
            <b className="mono">L{skill.level}</b>
            {pickText(lv.short, lang)}
          </span>
        ) : (
          <span className="poster-card__level poster-card__level--plain">
            <b className="mono">{skill.origin === 'matt' ? 'MATT' : skill.origin === 'pstack' ? 'PSTACK' : 'REPO'}</b>
          </span>
        )}
        <span className="poster-card__no mono">NO. {String(index + 1).padStart(2, '0')}</span>
        <span className="poster-card__hover">
          <span>{openLabel}</span>
          <ArrowUpRight size={15} />
        </span>
      </button>

      <div className="poster-card__body">
        <div className="poster-card__head">
          <h3 className="poster-card__title">{title}</h3>
          <span className="poster-card__origin mono" title={pickText(origin, lang)}>
            <i aria-hidden="true" />
            {originShort}
          </span>
        </div>
        <p className="poster-card__desc">{desc}</p>
        <div className="poster-card__foot">
          <span className="poster-card__slug mono">{skill.slug}</span>
          {!compact && (
            <span className="poster-card__tags">
              {tags.slice(0, 2).map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
