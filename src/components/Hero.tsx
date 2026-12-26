import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import type { Copy } from '../i18n'
import { cx, prefersReducedMotion, scrollToId, useCountUp, useInView } from '../lib'
import type { Lang, Theme } from '../types'
import { HeroCanvas } from './HeroCanvas'

interface Props {
  lang: Lang
  theme: Theme
  t: Copy
  onOpen: (slug: string) => void
}

function Stat({ value, label, active }: { value: number; label: string; active: boolean }) {
  const n = useCountUp(value, active, 1500)
  return (
    <div className="hero-stat">
      <span className="hero-stat__num">{n.toLocaleString('en-US')}</span>
      <span className="hero-stat__label">{label}</span>
    </div>
  )
}

export function Hero({ lang, theme, t, onOpen }: Props) {
  const [wordIndex, setWordIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [statsRef, statsVisible] = useInView<HTMLDivElement>({ once: true, threshold: 0.2 })

  const words = t.hero.keywords

  useEffect(() => {
    setWordIndex(0)
  }, [lang])

  useEffect(() => {
    if (prefersReducedMotion() || hovered || focused) return
    const id = window.setInterval(() => {
      setWordIndex((i) => (i + 1) % words.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [hovered, focused, words.length])

  const advance = () => setWordIndex((i) => (i + 1) % words.length)

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__backdrop" aria-hidden="true">
        <div className="hero__mist hero__mist--a" />
        <div className="hero__mist hero__mist--b" />
        <div className="hero__mist hero__mist--c" />
        <HeroCanvas theme={theme} />
        <div className="hero__grain" />
      </div>

      <div className="hero__tags" aria-hidden="false">
        {t.hero.orbit.map((slug, i) => (
          <button
            key={slug}
            type="button"
            className={cx('hero__tag', `hero__tag--${i + 1}`)}
            onClick={() => onOpen(slug)}
            tabIndex={-1}
            aria-label={lang === 'zh' ? `打开 ${slug} 图鉴` : `Open ${slug} plate`}
          >
            <span className="hero__tag-dot" />
            <span className="mono">{slug}</span>
          </button>
        ))}
      </div>

      <div className="hero__inner">
        <div className="hero__kicker">
          <span className="hero__kicker-dot" />
          <span className="mono">{t.hero.kicker}</span>
        </div>

        <h1 className="hero__title" id="hero-title" lang={lang === 'zh' ? 'zh-CN' : 'en'}>
          <span className="hero__line">{t.hero.line1}</span>
          <span className="hero__line hero__line--accent">
            {t.hero.line2Prefix && <span>{t.hero.line2Prefix}&nbsp;</span>}
            <button
              type="button"
              className="hero__keyword"
              onClick={advance}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))}
              onBlur={() => setFocused(false)}
              aria-label={`${t.hero.keywordHint}: ${words[wordIndex]}`}
            >
              <span key={`${lang}-${wordIndex}`} className="hero__keyword-text">
                {words[wordIndex]}
              </span>
            </button>
            {t.hero.line2Suffix && <span>{t.hero.line2Suffix}</span>}
          </span>
        </h1>

        <p className="hero__desc">{t.hero.desc}</p>

        <div className="hero__actions">
          <button type="button" className="btn btn--main btn--lg" onClick={() => scrollToId('gallery')}>
            <span>{t.hero.ctaPrimary}</span>
            <ArrowDown size={16} className="btn__arrow" />
          </button>
          <button type="button" className="btn btn--ghost btn--lg" onClick={() => scrollToId('method')}>
            <span>{t.hero.ctaSecondary}</span>
            <ArrowUpRight size={16} className="btn__arrow" />
          </button>
        </div>

        <div className="hero__stats" ref={statsRef}>
          {t.hero.stats.map((s) => (
            <Stat key={s.label} value={s.value} label={s.label} active={statsVisible} />
          ))}
        </div>
      </div>

      <button
        type="button"
        className="hero__scroll"
        onClick={() => scrollToId('method')}
        aria-label={t.hero.scroll}
      >
        <span className="mono">{t.hero.scroll}</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </button>
    </section>
  )
}
