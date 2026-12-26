import { useEffect, useState } from 'react'
import { Github, Menu, X } from 'lucide-react'
import type { Copy } from '../i18n'
import { cx, scrollToId, useScrolled, useActiveSection } from '../lib'
import type { Lang, Theme } from '../types'

interface Props {
  lang: Lang
  onLang: (lang: Lang) => void
  theme: Theme
  t: Copy
}

const SECTIONS = ['method', 'index', 'gallery', 'catalog', 'origins']

export function Nav({ lang, onLang, theme, t }: Props) {
  const scrolled = useScrolled(16)
  const active = useActiveSection(SECTIONS)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <header className={cx('nav', scrolled && 'is-scrolled', open && 'is-open')}>
      <div className="nav__inner">
        <a
          className="nav__brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            setOpen(false)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          aria-label="Skill Gallery"
        >
          <span className="nav__mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="34" height="34">
              <defs>
                <radialGradient id="navMark" cx="30%" cy="25%" r="90%">
                  <stop offset="0" stopColor="#26377f" />
                  <stop offset="1" stopColor="#0b0d14" />
                </radialGradient>
              </defs>
              <circle cx="20" cy="20" r="19" fill="url(#navMark)" stroke="rgba(140,165,255,.42)" strokeWidth="1" />
              <circle cx="20" cy="20" r="5.6" fill="none" stroke="#f3f5fa" strokeWidth="1.5" />
              <ellipse cx="20" cy="20" rx="14.5" ry="5.6" fill="none" stroke="#7c9bff" strokeWidth="1.5" transform="rotate(-28 20 20)" />
              <circle cx="31.4" cy="13" r="2.4" fill="#9bb2ff" />
              <circle cx="20" cy="20" r="1.9" fill="#f3f5fa" />
            </svg>
          </span>
          <span className="nav__brand-copy">
            <span className="nav__wordmark">Skill Gallery</span>
            <span className="nav__sub">{lang === 'zh' ? '精选技能图鉴' : 'curated skill atlas'}</span>
          </span>
        </a>

        <nav className="nav__links" aria-label={lang === 'zh' ? '主导航' : 'Primary'}>
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={cx('nav__link', active === id && 'is-current')}
              onClick={(e) => {
                e.preventDefault()
                go(id)
              }}
            >
              {t.nav[id as keyof Copy['nav']]}
            </a>
          ))}
        </nav>

        <div className="nav__controls">
          <div className="lang-pill" role="group" aria-label={t.langLabel}>
            <span className={cx('lang-pill__thumb', lang === 'en' && 'is-en')} aria-hidden="true" />
            <button
              type="button"
              className={cx('lang-pill__btn', lang === 'zh' && 'is-active')}
              aria-pressed={lang === 'zh'}
              onClick={() => onLang('zh')}
            >
              中
            </button>
            <button
              type="button"
              className={cx('lang-pill__btn', lang === 'en' && 'is-active')}
              aria-pressed={lang === 'en'}
              onClick={() => onLang('en')}
            >
              EN
            </button>
          </div>

          <a
            className="nav__icon-btn"
            href="https://github.com/wulinjun007/skill-gallery"
            target="_blank"
            rel="noreferrer"
            aria-label={t.nav.github}
            title={t.nav.github}
          >
            <Github size={17} />
          </a>

          <button
            type="button"
            className="nav__icon-btn nav__menu-btn"
            aria-label={open ? t.nav.close : t.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={cx('nav__sheet', open && 'is-open')} aria-hidden={!open}>
        <div className="nav__sheet-inner">
          {SECTIONS.map((id, i) => (
            <a
              key={id}
              href={`#${id}`}
              className={cx('nav__sheet-link', active === id && 'is-current')}
              tabIndex={open ? 0 : -1}
              onClick={(e) => {
                e.preventDefault()
                go(id)
              }}
            >
              <span className="mono">0{i + 1}</span>
              {t.nav[id as keyof Copy['nav']]}
            </a>
          ))}
          <div className="nav__sheet-foot">
            <span className="mono">{theme === 'dark' ? 'DARK' : 'LIGHT'} · {lang.toUpperCase()}</span>
            <a href="https://github.com/wulinjun007/skill-gallery" target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
              <Github size={15} /> GitHub
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
