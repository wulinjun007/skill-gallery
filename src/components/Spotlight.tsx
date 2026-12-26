import { ArrowUpRight, Check } from 'lucide-react'
import type { Copy } from '../i18n'
import { SKILL_BY_SLUG, pickText } from '../data/gallery'
import type { Lang } from '../types'
import { SectionHead } from './SectionHead'

interface Props {
  lang: Lang
  t: Copy
  onOpen: (slug: string) => void
}

const FEATURED = ['grilling', 'create-verification-skill', 'correct']

export function Spotlight({ lang, t, onOpen }: Props) {
  return (
    <section className="section spotlight" id="spotlight" aria-labelledby="spotlight-title">
      <div className="container">
        <div className="spotlight__head">
          <SectionHead eyebrow={t.spotlight.eyebrow} titleA={t.spotlight.titleA} titleB={t.spotlight.titleB} desc={t.spotlight.desc} id="spotlight-title" />
          <span className="spotlight__hint mono">{t.spotlight.hint}</span>
        </div>

        <div className="deck">
          {FEATURED.map((slug, i) => {
            const s = SKILL_BY_SLUG[slug]
            if (!s) return null
            const points = pickText(s.points, lang).slice(0, 2)
            return (
              <article key={slug} className={`plate plate--${i + 1}`} style={{ top: `calc(var(--nav-h) + ${24 + i * 20}px)` }}>
                <div className="plate__visual">
                  <button type="button" className="plate__cover" onClick={() => onOpen(slug)} aria-label={`${t.spotlight.open}: ${pickText(s.title, lang)}`}>
                    <img src={s.cover} alt={`${pickText(s.title, lang)} — ${t.spotlight.eyebrow}`} loading="lazy" decoding="async" />
                    <span className="plate__no mono">
                      {String(i + 1).padStart(2, '0')} <i>/ 03</i>
                    </span>
                  </button>
                </div>
                <div className="plate__copy">
                  <span className="plate__kicker mono">{pickText(s.kicker, lang)}</span>
                  <h3 className="plate__title">{pickText(s.title, lang)}</h3>
                  <p className="plate__desc">{pickText(s.desc, lang)}</p>
                  <ul className="plate__points">
                    {points.map((p) => (
                      <li key={p}>
                        <span className="plate__check" aria-hidden="true">
                          <Check size={12} strokeWidth={2.6} />
                        </span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="plate__foot">
                    <button type="button" className="btn btn--main btn--sm" onClick={() => onOpen(slug)}>
                      <span>{t.spotlight.open}</span>
                      <ArrowUpRight size={15} className="btn__arrow" />
                    </button>
                    <span className="plate__author mono">
                      {s.author} · {s.slug}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
