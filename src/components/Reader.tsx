import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, ExternalLink, Link2, Terminal, X } from 'lucide-react'
import type { Copy as CopyText } from '../i18n'
import {
  ALL_SKILLS,
  COLLECTIONS,
  CORE,
  EXTRA,
  GALLERY,
  LEVEL_INFO,
  ORIGINS,
  SKILL_BY_SLUG,
  STEPS,
  pickText,
} from '../data/gallery'
import { copyText, cx, useBodyLock, useCopy } from '../lib'
import type { Lang, SkillItem } from '../types'

interface Props {
  slug: string | null
  lang: Lang
  t: CopyText
  onOpen: (slug: string | null) => void
}

function collectionLabel(s: SkillItem, lang: Lang): string {
  if (s.collection === 'index') return lang === 'zh' ? '原仓库技能' : 'Repo original'
  const c = COLLECTIONS.find((x) => x.key === s.collection)
  return c ? pickText(c.label, lang) : ''
}

function getRelated(skill: SkillItem): SkillItem[] {
  if (skill.isExtra) {
    const idx = EXTRA.findIndex((s) => s.slug === skill.slug)
    const same = EXTRA.filter((s) => s.origin === skill.origin)
    const pos = same.findIndex((s) => s.slug === skill.slug)
    const out: SkillItem[] = []
    for (let k = 1; k < same.length && out.length < 3; k++) {
      const a = same[(pos + k) % same.length]
      const b = same[(pos - k + same.length) % same.length]
      if (a && a.slug !== skill.slug && !out.includes(a)) out.push(a)
      if (out.length < 3 && b && b.slug !== skill.slug && !out.includes(b)) out.push(b)
    }
    void idx
    return out.slice(0, 3)
  }
  if (skill.core) {
    const sameStep = CORE.filter((s) => s.slug !== skill.slug && s.step === skill.step)
    const rest = CORE.filter((s) => s.slug !== skill.slug && s.step !== skill.step && (s.featured || s.step === 1))
    return [...sameStep, ...rest].slice(0, 3)
  }
  const sameCol = GALLERY.filter((s) => !s.core && s.slug !== skill.slug && s.collection === skill.collection)
  const others = GALLERY.filter((s) => !s.core && s.slug !== skill.slug && s.collection !== skill.collection)
  return [...sameCol, ...others].slice(0, 3)
}

function neighbors(skill: SkillItem): { prev: SkillItem | null; next: SkillItem | null } {
  const pool = skill.isExtra ? EXTRA : GALLERY
  const i = pool.findIndex((s) => s.slug === skill.slug)
  if (i < 0) return { prev: null, next: null }
  return {
    prev: i > 0 ? pool[i - 1] : null,
    next: i < pool.length - 1 ? pool[i + 1] : null,
  }
}

export function Reader({ slug, lang, t, onOpen }: Props) {
  const skill = slug ? SKILL_BY_SLUG[slug] : undefined
  const open = Boolean(skill)
  useBodyLock(open)

  const [copiedCmd, copyCmd] = useCopy()
  const [copiedLink, copyLink] = useCopy()
  const [progress, setProgress] = useState(0)
  const sheetRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  const close = useCallback(() => onOpen(null), [onOpen])

  useEffect(() => {
    if (!open) return
    restoreFocus.current = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    void prevOverflow
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener('keydown', onKey)
    const id = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(id)
      restoreFocus.current?.focus?.({ preventScroll: true })
    }
  }, [open, close])

  useEffect(() => {
    if (!skill) return
    setProgress(0)
    sheetRef.current?.scrollTo({ top: 0 })
    const prevTitle = document.title
    const title = pickText(skill.title, lang)
    document.title = `${title} · Skill Gallery`
    return () => {
      document.title = prevTitle
    }
  }, [skill, lang])

  const related = useMemo(() => (skill ? getRelated(skill) : []), [skill])
  const nav = useMemo(() => (skill ? neighbors(skill) : { prev: null, next: null }), [skill])

  if (!skill) return null

  const title = pickText(skill.title, lang)
  const desc = pickText(skill.desc, lang)
  const why = pickText(skill.why, lang)
  const points = pickText(skill.points, lang)
  const kicker = pickText(skill.kicker, lang)
  const lv = skill.level ? LEVEL_INFO[skill.level] : null
  const step = skill.step ? STEPS.find((s) => s.step === skill.step) : null
  const kind = skill.core ? t.reader.core : skill.isExtra ? t.reader.extra : t.reader.pick
  const collection = collectionLabel(skill, lang)
  const originName = pickText(ORIGINS[skill.origin]?.name ?? { zh: skill.author, en: skill.author }, lang)
  const shareUrl = `${window.location.origin}${window.location.pathname}#/skill/${skill.slug}`

  const onSheetScroll = () => {
    const el = sheetRef.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    setProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0)
  }

  const go = (nextSlug: string) => {
    onOpen(nextSlug)
  }

  return (
    <div className="reader" role="dialog" aria-modal="true" aria-labelledby="reader-title" data-kind={skill.core ? 'core' : skill.isExtra ? 'extra' : 'pick'}>
      <div className="reader__scrim" onClick={close} aria-hidden="true" />
      <div className="reader__sheet" ref={sheetRef} onScroll={onSheetScroll}>
        <div className="reader__progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>

        <header className="reader__bar">
          <div className="reader__bar-inner">
            <button type="button" className="reader__back" onClick={close} aria-label={t.reader.back}>
              <ArrowLeft size={16} />
              <span>{t.reader.back}</span>
            </button>
            <span className="reader__crumb mono">SKILL GALLERY / {kind.toUpperCase()}</span>
            <div className="reader__bar-actions">
              <button
                type="button"
                className={cx('reader__action', copiedLink && 'is-done')}
                onClick={() => copyLink(shareUrl)}
                aria-label={copiedLink ? t.reader.linkCopied : t.reader.copyLink}
              >
                {copiedLink ? <Check size={15} /> : <Link2 size={15} />}
                <span>{copiedLink ? t.reader.linkCopied : t.reader.copyLink}</span>
              </button>
              <button ref={closeRef} type="button" className="reader__close" onClick={close} aria-label={t.reader.close}>
                <X size={18} />
              </button>
            </div>
          </div>
        </header>

        <article className="reader__article">
          <header className="reader__hero">
            <div className="reader__hero-top">
              <span className="reader__kind mono">{kind}</span>
              <span className="reader__step mono">{kicker}</span>
            </div>
            <h1 id="reader-title" className={cx('reader__title', skill.isExtra && 'reader__title--mono')}>
              {title}
            </h1>
            <p className="reader__lead">{desc}</p>
            <div className="reader__byline">
              <span className="reader__avatar" aria-hidden="true">{originName.slice(0, 1)}</span>
              <span className="reader__byline-name">{originName}</span>
              <span className="reader__byline-sep" aria-hidden="true">·</span>
              <a href={skill.repoUrl} target="_blank" rel="noreferrer" className="reader__byline-repo mono">
                {skill.repo}
              </a>
            </div>
          </header>

          <figure className="reader__cover">
            <img src={skill.cover} alt={`${title} — ${kicker}`} />
            <figcaption className="mono">
              <span>{skill.slug}</span>
              <span>ORIGINAL COVER · 1200 × 800</span>
            </figcaption>
          </figure>

          <div className="reader__chips">
            {skill.isExtra ? (
              <span className="reader__chip reader__chip--plain mono">REPO · {skill.origin === 'matt' ? 'mattpocock/skills' : 'pstack'}</span>
            ) : (
              lv && skill.level && (
                <span className="reader__chip" style={{ '--lv': lv.color } as CSSProperties}>
                  <b className="mono">L{skill.level}</b> {pickText(lv.name, lang)}
                </span>
              )
            )}
            {step && (
              <span className="reader__chip">
                <b className="mono">STEP {String(step.step).padStart(2, '0')}</b> {pickText(step.short, lang)}
              </span>
            )}
            <span className="reader__chip reader__chip--plain">{collection}</span>
            <a className="reader__chip reader__chip--link" href={skill.repoUrl} target="_blank" rel="noreferrer">
              {t.reader.viewOnGithub}
              <ArrowUpRight size={13} />
            </a>
          </div>

          <div className="reader__body">
            <section className="reader__section">
              <h2>
                <span className="reader__sno mono">01</span>
                {t.reader.why}
              </h2>
              <p className="reader__paragraph">{why}</p>
            </section>

            {points.length > 0 && (
              <section className="reader__section">
                <h2>
                  <span className="reader__sno mono">02</span>
                  {t.reader.how}
                </h2>
                <ul className="reader__points">
                  {points.map((p) => (
                    <li key={p}>
                      <span className="reader__point-mark" aria-hidden="true">
                        <Check size={12} strokeWidth={2.6} />
                      </span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="reader__section">
              <h2>
                <span className="reader__sno mono">{points.length > 0 ? '03' : '02'}</span>
                {t.reader.install}
              </h2>
              <div className="reader__cmd">
                <Terminal size={16} className="reader__cmd-icon" aria-hidden="true" />
                <code>{skill.install}</code>
                <button type="button" className={cx('reader__cmd-copy', copiedCmd && 'is-done')} onClick={() => copyCmd(skill.install)} aria-label={t.reader.copyInstall}>
                  {copiedCmd ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedCmd ? t.reader.copied : t.reader.copyInstall}</span>
                </button>
              </div>
              {skill.origin === 'both' && (
                <p className="reader__cmd-note">
                  {lang === 'zh'
                    ? 'Matt Pocock 的 mattpocock/skills 也收录了同名 TDD 技能：npx skills add mattpocock/skills --skill tdd'
                    : 'Matt Pocock’s mattpocock/skills also ships a TDD skill: npx skills add mattpocock/skills --skill tdd'}
                </p>
              )}
            </section>

            <aside className="reader__meta" aria-label={t.reader.meta}>
              <h2 className="mono">{t.reader.meta}</h2>
              <dl>
                <div>
                  <dt>{t.reader.author}</dt>
                  <dd>{skill.author}</dd>
                </div>
                <div>
                  <dt>{t.reader.source}</dt>
                  <dd>
                    <a href={skill.repoUrl} target="_blank" rel="noreferrer">
                      {skill.repo} <ExternalLink size={12} />
                    </a>
                  </dd>
                </div>
                {lv && skill.level && (
                  <div>
                    <dt>{t.reader.level}</dt>
                    <dd>
                      L{skill.level} · {pickText(lv.name, lang)}
                    </dd>
                  </div>
                )}
                {step && (
                  <div>
                    <dt>{t.reader.step}</dt>
                    <dd>
                      {String(step.step).padStart(2, '0')} · {pickText(step.label, lang)}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{t.reader.collection}</dt>
                  <dd>{collection}</dd>
                </div>
                <div>
                  <dt>{t.reader.tags}</dt>
                  <dd className="reader__meta-tags">
                    {skill.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          <section className="reader__related">
            <div className="reader__related-head">
              <h2 className="mono">{t.reader.related}</h2>
              <span className="mono">{String(related.length).padStart(2, '0')} / {String((skill.isExtra ? EXTRA.length : GALLERY.length)).padStart(2, '0')}</span>
            </div>
            <div className="reader__related-grid">
              {related.map((r) => (
                <button key={r.slug} type="button" className="related-card" onClick={() => go(r.slug)}>
                  <span className="related-card__thumb">
                    <img src={r.cover} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="related-card__copy">
                    <span className="related-card__kicker mono">{pickText(r.kicker, lang)}</span>
                    <span className="related-card__title">{pickText(r.title, lang)}</span>
                    <span className="related-card__slug mono">{r.slug}</span>
                  </span>
                  <ArrowUpRight size={16} className="related-card__arrow" />
                </button>
              ))}
            </div>
          </section>

          <footer className="reader__pager">
            {nav.prev ? (
              <button type="button" className="reader__pager-btn" onClick={() => go(nav.prev!.slug)}>
                <span className="mono">
                  <ArrowLeft size={13} /> {t.reader.prev}
                </span>
                <strong>{pickText(nav.prev.title, lang)}</strong>
              </button>
            ) : (
              <span />
            )}
            {nav.next ? (
              <button type="button" className="reader__pager-btn reader__pager-btn--next" onClick={() => go(nav.next!.slug)}>
                <span className="mono">
                  {t.reader.next} <ArrowRight size={13} />
                </span>
                <strong>{pickText(nav.next.title, lang)}</strong>
              </button>
            ) : (
              <span />
            )}
          </footer>

          <div className="reader__end">
            <span className="mono">
              {ALL_SKILLS.length} PLATES · {skill.slug} · {skill.repo}
            </span>
            <button type="button" className="btn btn--main btn--sm" onClick={close}>
              <ArrowLeft size={14} />
              <span>{t.reader.back}</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  )
}

/* helper kept for potential share sheets */
export async function copyShare(text: string) {
  return copyText(text)
}
