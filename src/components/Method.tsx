import { ArrowUp, ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { Copy } from '../i18n'
import { CONSTRAINT_LAYERS, CORE, PRINCIPLES, STEPS, pickText } from '../data/gallery'
import { useInView } from '../lib'
import type { Lang } from '../types'
import { SectionHead } from './SectionHead'

interface Props {
  lang: Lang
  t: Copy
  onOpen: (slug: string) => void
}

function PrincipleArt({ n }: { n: number }) {
  const common = {
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  if (n === 1) {
    return (
      <svg viewBox="0 0 260 160" className="principle-art" aria-hidden="true">
        <g {...common} strokeWidth="1.2">
          <path d="M64 80 C 98 80, 102 38, 134 38" className="pa-lo" />
          <path d="M64 80 C 98 80, 102 80, 134 80" className="pa-hi" strokeWidth="1.5" />
          <path d="M64 80 C 98 80, 102 122, 134 122" className="pa-lo" />
          <circle cx="42" cy="80" r="20" className="pa-lo" />
          <text x="42" y="86" textAnchor="middle" className="pa-t pa-t-hi" style={{ fontSize: 15 }}>
            ?
          </text>
          <circle cx="42" cy="80" r="28" className="pa-faint" strokeDasharray="2 5" />

          <rect x="134" y="20" width="96" height="36" rx="9" className="pa-lo" />
          <line x1="148" y1="33" x2="202" y2="33" className="pa-lo" />
          <line x1="148" y1="43" x2="180" y2="43" className="pa-faint" />

          <rect x="134" y="62" width="96" height="36" rx="9" className="pa-hi pa-fill-soft" strokeWidth="1.5" />
          <line x1="148" y1="75" x2="194" y2="75" className="pa-hi" />
          <line x1="148" y1="85" x2="172" y2="85" className="pa-hi pa-faint" />
          <circle cx="214" cy="80" r="7.5" className="pa-hi" />
          <path d="M210.5 80 L213 82.5 L218 77.5" className="pa-hi" strokeWidth="1.6" />
          <path d="M239 80 L250 80 M244.5 74.5 L250 80 L244.5 85.5" className="pa-hi" strokeWidth="1.3" />

          <rect x="134" y="104" width="96" height="36" rx="9" className="pa-lo" />
          <line x1="148" y1="117" x2="188" y2="117" className="pa-lo" />
          <line x1="148" y1="127" x2="170" y2="127" className="pa-faint" />

          <circle cx="80" cy="48" r="2" className="pa-fill-hi" />
          <circle cx="86" cy="112" r="2" className="pa-fill-hi" />
        </g>
      </svg>
    )
  }
  if (n === 2) {
    return (
      <svg viewBox="0 0 260 160" className="principle-art" aria-hidden="true">
        <g {...common} strokeWidth="1.2">
          <rect x="24" y="22" width="146" height="112" rx="13" className="pa-lo" />
          <path d="M24 44 H170" className="pa-faint" />
          <circle cx="38" cy="33" r="2.4" className="pa-lo" />
          <circle cx="46" cy="33" r="2.4" className="pa-lo" />
          <circle cx="54" cy="33" r="2.4" className="pa-lo" />

          {/* row 1: failing */}
          <rect x="40" y="58" width="16" height="16" rx="4.5" className="pa-hi" />
          <path d="M44.5 62.5 L51.5 69.5 M51.5 62.5 L44.5 69.5" className="pa-hi" strokeWidth="1.4" />
          <line x1="66" y1="66" x2="148" y2="66" className="pa-lo" />
          <text x="120" y="96" className="pa-t pa-t-hi" style={{ fontSize: 8.5 }}>
            RED
          </text>

          {/* row 2: fixed */}
          <rect x="40" y="84" width="16" height="16" rx="4.5" className="pa-hi pa-fill-soft" />
          <path d="M44 92.2 L47.4 95.4 L52.4 89" className="pa-hi" strokeWidth="1.5" />
          <line x1="66" y1="92" x2="138" y2="92" className="pa-lo" />

          {/* row 3: verified */}
          <rect x="40" y="108" width="16" height="16" rx="4.5" className="pa-lo" />
          <path d="M44 116.2 L47.4 119.4 L52.4 113" className="pa-hi" strokeWidth="1.5" />
          <line x1="66" y1="116" x2="126" y2="116" className="pa-lo" />

          {/* proof badge + loop */}
          <circle cx="204" cy="76" r="27" className="pa-lo" />
          <circle cx="204" cy="76" r="34" className="pa-faint" strokeDasharray="3 6" />
          <path d="M191 76.5 L200 85.5 L218 66.5" className="pa-hi" strokeWidth="2" />
          <path d="M238 58 A 44 44 0 0 1 240 100" className="pa-lo" />
          <path d="M240 100 L233.5 94 M240 100 L246.5 94.5" className="pa-lo" />
          <circle cx="184" cy="34" r="2.2" className="pa-fill-hi" />
          <circle cx="228" cy="120" r="2.2" className="pa-fill-hi" />
        </g>
      </svg>
    )
  }
  if (n === 3) {
    const bars = [
      { w: 170, y: 22, cls: 'pa-hi pa-fill-soft', sw: 1.5 },
      { w: 140, y: 46, cls: 'pa-lo', sw: 1.2 },
      { w: 110, y: 70, cls: 'pa-lo', sw: 1.2 },
      { w: 82, y: 94, cls: 'pa-lo', sw: 1.2 },
      { w: 56, y: 118, cls: 'pa-faint', sw: 1.2 },
    ]
    return (
      <svg viewBox="0 0 260 160" className="principle-art" aria-hidden="true">
        <g {...common} strokeWidth="1.2">
          {bars.map((b, i) => {
            const x = 112 - b.w / 2
            return (
              <g key={i}>
                <rect x={x} y={b.y} width={b.w} height="17" rx="5.5" className={b.cls} strokeWidth={b.sw} />
                <line x1={x + 10} y1={b.y + 8.5} x2={x + Math.min(40, b.w - 12)} y2={b.y + 8.5} className={i === 0 ? 'pa-hi' : 'pa-faint'} />
                <text x={x + b.w + 10} y={b.y + 12} className={`pa-t ${i === 0 ? 'pa-t-hi' : ''}`} style={{ fontSize: 8 }}>
                  {`0${i + 1}`}
                </text>
              </g>
            )
          })}
          <path d="M238 132 V30" className="pa-hi" strokeWidth="1.4" />
          <path d="M232.5 36 L238 28 L243.5 36" className="pa-hi" strokeWidth="1.4" />
          <text x="38" y="92" className="pa-t" style={{ fontSize: 8, letterSpacing: 1.4 }} transform="rotate(-90 38 92)">
            LEVERAGE
          </text>
          <circle cx="34" cy="30" r="2.2" className="pa-fill-hi" />
        </g>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 260 160" className="principle-art" aria-hidden="true">
      <g {...common} strokeWidth="1.2">
        <path d="M70 118 A 62 46 -12 1 1 196 62" className="pa-lo" strokeDasharray="4 6" />
        <path d="M196 62 L190 72 M196 62 L186 59" className="pa-lo" />
        <path d="M56 74 A 62 46 -12 0 1 92 42" className="pa-hi" strokeWidth="1.6" />
        <path d="M92 42 L82 41 M92 42 L87 51" className="pa-hi" strokeWidth="1.6" />

        {/* stacked environment blocks */}
        <rect x="94" y="86" width="68" height="28" rx="7" className="pa-lo" />
        <line x1="106" y1="100" x2="140" y2="100" className="pa-faint" />
        <rect x="104" y="54" width="48" height="26" rx="7" className="pa-hi pa-fill-soft" strokeWidth="1.5" />
        <path d="M130 60 L130 74 M123 67 L130 74 L137 67" className="pa-hi" strokeWidth="1.4" />
        <path d="M130 86 L130 80" className="pa-hi" />
        <path d="M178 46 L186 38 M186 46 L178 38 M182 50 L182 34" className="pa-hi" strokeWidth="1.3" />
        <circle cx="72" cy="90" r="3" className="pa-lo" />
        <circle cx="188" cy="96" r="3" className="pa-lo" />
        <circle cx="150" cy="134" r="3" className="pa-lo" />
        <circle cx="150" cy="134" r="7" className="pa-faint" />
      </g>
    </svg>
  )
}

export function Method({ lang, t, onOpen }: Props) {
  const [layersRef, layersVisible] = useInView<HTMLDivElement>({ once: true, threshold: 0.25 })

  return (
    <section className="section method" id="method" aria-labelledby="method-title">
      <div className="container">
        <SectionHead eyebrow={t.method.eyebrow} titleA={t.method.titleA} titleB={t.method.titleB} desc={t.method.desc} id="method-title" />

        <div className="principles">
          {PRINCIPLES.map((p, i) => {
            const title = pickText(p.title, lang)
            const desc = pickText(p.desc, lang)
            return (
              <article key={p.n} className="principle" data-reveal style={{ '--d': `${i * 80}ms`, '--accent-local': p.accent } as CSSProperties}>
                <div className="principle__art">
                  <PrincipleArt n={p.n} />
                </div>
                <div className="principle__meta">
                  <span className="principle__badge mono">{String(p.n).padStart(2, '0')}</span>
                  <span className="mono principle__label">{t.method.principleLabel}</span>
                </div>
                <h3 className="principle__title">{title}</h3>
                <p className="principle__desc">{desc}</p>
                <div className="principle__skills">
                  {p.skills.map((slug) => (
                    <button key={slug} type="button" className="chip" onClick={() => onOpen(slug)}>
                      <span className="mono">{slug}</span>
                      <ArrowUpRight size={12} />
                    </button>
                  ))}
                </div>
              </article>
            )
          })}
        </div>

        {/* -------- 5-step workflow rail -------- */}
        <div className="flow">
          <div className="flow__head" data-reveal>
            <div>
              <span className="eyebrow eyebrow--plain mono">{t.method.skillsLabel} · 14 CORE</span>
              <h3 className="flow__title">{t.method.railTitle}</h3>
            </div>
            <p className="flow__sub">{t.method.railSub}</p>
          </div>

          <ol className="flow__rail">
            {STEPS.map((st, i) => {
              const skills = CORE.filter((s) => s.step === st.step)
              return (
                <li key={st.step} className="flow-step" data-reveal style={{ '--d': `${i * 60}ms` } as CSSProperties}>
                  <div className="flow-step__index">
                    <span className="flow-step__no">{String(st.step).padStart(2, '0')}</span>
                    <span className="flow-step__short mono">{pickText(st.short, lang)}</span>
                  </div>
                  <div className="flow-step__copy">
                    <h4>{pickText(st.label, lang)}</h4>
                    <p>{pickText(st.hint, lang)}</p>
                  </div>
                  <div className="flow-step__skills">
                    {skills.map((s) => (
                      <button key={s.slug} type="button" className="flow-skill" onClick={() => onOpen(s.slug)}>
                        <span className="flow-skill__thumb">
                          <img src={s.cover} alt="" loading="lazy" decoding="async" />
                        </span>
                        <span className="flow-skill__meta">
                          <span className="flow-skill__name mono">{s.slug}</span>
                          <span className="flow-skill__title">{pickText(s.title, lang)}</span>
                        </span>
                        <ArrowUpRight size={14} className="flow-skill__arrow" />
                      </button>
                    ))}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        {/* -------- five layers of constraints -------- */}
        <div className="layers" data-reveal>
          <div className="layers__copy">
            <div className="eyebrow">
              <span className="eyebrow__bar" aria-hidden="true" />
              <span className="mono">{t.method.constraintEyebrow}</span>
            </div>
            <h3 className="layers__title">{t.method.constraintTitle}</h3>
            <p className="layers__desc">{t.method.constraintDesc}</p>
            <blockquote className="layers__quote">{t.method.constraintQuote}</blockquote>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onOpen('correct')}>
              <span className="mono">{t.method.constraintFoot}</span>
              <ArrowUpRight size={14} className="btn__arrow" />
            </button>
          </div>

          <div className="layers__viz" ref={layersRef}>
            <div className="layers__caption">
              <span className="mono">{t.method.constraintHint}</span>
              <span className="layers__arrow" aria-hidden="true">
                <ArrowUp size={14} />
              </span>
            </div>
            <div className="layers__bars">
              {CONSTRAINT_LAYERS.map((l, i) => (
                <div
                  key={l.n}
                  className="layer-bar"
                  style={
                    {
                      '--w': `${layersVisible ? l.w : 0}%`,
                      '--col': l.color,
                      '--d': `${i * 90}ms`,
                    } as CSSProperties
                  }
                >
                  <div className="layer-bar__inner">
                    <span className="layer-bar__no mono">{String(l.n).padStart(2, '0')}</span>
                    <span className="layer-bar__label">{pickText(l.label, lang)}</span>
                    <span className="layer-bar__note">{pickText(l.note, lang)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
