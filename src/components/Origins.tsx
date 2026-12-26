import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { Copy } from '../i18n'
import { ALL_SKILLS, ORIGINS, pickText } from '../data/gallery'
import { scrollToId } from '../lib'
import type { Lang } from '../types'
import { SectionHead } from './SectionHead'

interface Props {
  lang: Lang
  t: Copy
}

const ARTICLE_URL = 'https://mp.weixin.qq.com/s/g37CI5CqDnidY_vXs5bwvQ'
const VIDEO_URL = 'https://www.bilibili.com/video/BV1vfyczoE7U/'

function PaperPlane() {
  return (
    <svg viewBox="0 0 120 80" className="source-art" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 44 L100 14 L72 66 L54 48 Z" />
        <path d="M54 48 L100 14" />
        <path d="M54 48 L52 64 L62 56" />
        <path d="M82 48 C 92 50, 100 54, 106 60" strokeDasharray="2 4" />
        <path d="M84 62 C 92 64, 98 67, 102 72" strokeDasharray="2 4" />
        <circle cx="30" cy="22" r="2" />
        <circle cx="22" cy="62" r="1.6" />
      </g>
    </svg>
  )
}

function PlayOrbit() {
  return (
    <svg viewBox="0 0 120 80" className="source-art" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="60" cy="40" r="25" />
        <ellipse cx="60" cy="40" rx="46" ry="14" transform="rotate(-20 60 40)" strokeDasharray="3 5" />
        <path d="M53 30 L72 40 L53 50 Z" />
        <circle cx="101" cy="24" r="3" />
        <circle cx="15" cy="54" r="2" />
        <path d="M98 58 L104 52 M104 58 L98 52" strokeWidth="1.1" />
      </g>
    </svg>
  )
}

export function Origins({ lang, t }: Props) {
  const cards = [
    {
      key: 'matt' as const,
      initials: 'MP',
      handle: '@mattpocockuk',
      href: ORIGINS.matt.url,
      skills: ALL_SKILLS.filter((s) => s.repo === 'mattpocock/skills').length,
    },
    {
      key: 'pstack' as const,
      initials: 'LT',
      handle: '@poteto',
      href: ORIGINS.pstack.url,
      skills: ALL_SKILLS.filter((s) => s.repo === 'backnotprop/pstack').length,
    },
  ]

  return (
    <section className="section origins" id="origins" aria-labelledby="origins-title">
      <div className="container">
        <SectionHead eyebrow={t.origins.eyebrow} titleA={t.origins.titleA} titleB={t.origins.titleB} desc={t.origins.desc} id="origins-title" />

        <div className="origins__grid">
          {cards.map((c, i) => {
            const o = ORIGINS[c.key]
            return (
              <article key={c.key} className={`origin-card origin-card--${c.key}`} data-reveal style={{ '--d': `${i * 90}ms` } as CSSProperties}>
                <div className="origin-card__head">
                  <div className="origin-card__avatar" aria-hidden="true">
                    <span>{c.initials}</span>
                  </div>
                  <div className="origin-card__id">
                    <h3>{pickText(o.name, lang)}</h3>
                    <p className="origin-card__role">{pickText(o.role, lang)}</p>
                    <span className="origin-card__handle mono">{c.handle}</span>
                  </div>
                </div>

                <p className="origin-card__note">{pickText(o.note, lang)}</p>

                <dl className="origin-card__stats">
                  <div>
                    <dt className="mono">{t.origins.stars}</dt>
                    <dd>{o.stars}</dd>
                  </div>
                  <div>
                    <dt className="mono">{t.origins.skills}</dt>
                    <dd>
                      {c.skills}
                      <span className="origin-card__of"> / {o.count}</span>
                    </dd>
                  </div>
                </dl>

                <div className="origin-card__foot">
                  <span className="origin-card__repo mono">{o.repo}</span>
                  <a className="btn btn--ghost btn--sm" href={c.href} target="_blank" rel="noreferrer">
                    <span>{t.origins.viewRepo}</span>
                    <ArrowUpRight size={14} className="btn__arrow" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>

        <div className="sources">
          <a className="source-card" href={ARTICLE_URL} target="_blank" rel="noreferrer" data-reveal>
            <div className="source-card__copy">
              <span className="source-card__tag mono">{t.origins.articleLabel} · mp.weixin.qq.com</span>
              <h3>{t.origins.articleTitle}</h3>
              <p>{t.origins.articleDesc}</p>
              <span className="source-card__go">
                {t.origins.read}
                <ArrowUpRight size={15} />
              </span>
            </div>
            <div className="source-card__art">
              <PaperPlane />
            </div>
          </a>

          <a className="source-card" href={VIDEO_URL} target="_blank" rel="noreferrer" data-reveal style={{ '--d': '90ms' } as CSSProperties}>
            <div className="source-card__copy">
              <span className="source-card__tag mono">{t.origins.videoLabel} · bilibili.com</span>
              <h3>{t.origins.videoTitle}</h3>
              <p>{t.origins.videoDesc}</p>
              <span className="source-card__go">
                {t.origins.watch}
                <ArrowUpRight size={15} />
              </span>
            </div>
            <div className="source-card__art">
              <PlayOrbit />
            </div>
          </a>
        </div>

        <div className="origins__atlas" data-reveal>
          <div className="origins__atlas-copy">
            <span className="origin-card__repo mono">SKILLATLAS · 24 SOURCES · 17,735 SKILLS</span>
            <h3>{t.origins.atlasTitle}</h3>
            <p>{t.origins.atlasDesc}</p>
          </div>
          <button type="button" className="btn btn--ghost btn--capsule" onClick={() => scrollToId('catalog')}>
            <span>{t.origins.atlasCta}</span>
            <ArrowUpRight size={15} className="btn__arrow" />
          </button>
        </div>
      </div>
    </section>
  )
}
