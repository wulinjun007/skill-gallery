import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowUpRight, Check, Copy, ExternalLink, Link2, Terminal, X } from 'lucide-react'
import type { Copy as CopyText } from '../i18n'
import { LEVEL_INFO, pickText } from '../data/gallery'
import {
  SOURCE_BY_CODE,
  catDesc,
  catHasZh,
  catLabel,
  catTitle,
  categoryCover,
  formatFull,
  popLabel,
  type CatalogSkill,
} from '../data/catalog'
import { cx, useBodyLock, useCopy } from '../lib'
import type { Lang } from '../types'

interface Props {
  skill: CatalogSkill
  all: CatalogSkill[]
  lang: Lang
  t: CopyText
  onClose: () => void
  onSelect: (id: string) => void
}

export function CatalogModal({ skill, all, lang, t, onClose, onSelect }: Props) {
  useBodyLock(true)
  const [copiedCmd, copyCmd] = useCopy()
  const [copiedLink, copyLink] = useCopy()
  const [progress, setProgress] = useState(0)
  const sheetRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  const close = useCallback(() => onClose(), [onClose])

  useEffect(() => {
    restoreFocus.current = document.activeElement as HTMLElement | null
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
  }, [close])

  useEffect(() => {
    setProgress(0)
    sheetRef.current?.scrollTo({ top: 0 })
  }, [skill.id])

  const related = useMemo(() => {
    return all
      .filter((s) => s.id !== skill.id && s.c === skill.c)
      .sort((a, b) => (b.p || 0) - (a.p || 0))
      .slice(0, 3)
  }, [all, skill])

  const title = catTitle(skill, lang)
  const desc = catDesc(skill, lang)
  const category = catLabel(skill.c, lang)
  const lvInfo = LEVEL_INFO[skill.lv] || LEVEL_INFO[1]
  const sources = (skill.s || []).map((code) => SOURCE_BY_CODE[code]).filter(Boolean)
  const pop = skill.p && skill.pk ? `${popLabel(skill.pk, lang)} ${formatFull(skill.p)}` : null
  const zhMissing = lang === 'zh' && !catHasZh(skill)
  const showOriginal = lang === 'zh' && catHasZh(skill) && Boolean(skill.d && skill.d.trim()) && skill.d!.trim() !== desc
  const shareUrl = `${window.location.origin}${window.location.pathname}#/catalog/${skill.id}`
  const author = skill.a?.trim() || '—'

  const onScroll = () => {
    const el = sheetRef.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    setProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0)
  }

  return (
    <div className="reader cat-modal" role="dialog" aria-modal="true" aria-labelledby="cat-modal-title">
      <div className="reader__scrim" onClick={close} aria-hidden="true" />
      <div className="reader__sheet" ref={sheetRef} onScroll={onScroll}>
        <div className="reader__progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>

        <header className="reader__bar">
          <div className="reader__bar-inner">
            <button type="button" className="reader__back" onClick={close} aria-label={t.catalog.modalBack}>
              <ArrowLeft size={16} />
              <span>{t.catalog.modalBack}</span>
            </button>
            <span className="reader__crumb mono">SKILL GALLERY / SKILLATLAS CATALOG</span>
            <div className="reader__bar-actions">
              <button
                type="button"
                className={cx('reader__action', copiedLink && 'is-done')}
                onClick={() => copyLink(shareUrl)}
                aria-label={copiedLink ? t.catalog.linkCopied : t.catalog.copyLink}
              >
                {copiedLink ? <Check size={15} /> : <Link2 size={15} />}
                <span>{copiedLink ? t.catalog.linkCopied : t.catalog.copyLink}</span>
              </button>
              <button ref={closeRef} type="button" className="reader__close" onClick={close} aria-label={t.catalog.close}>
                <X size={18} />
              </button>
            </div>
          </div>
        </header>

        <article className="reader__article">
          <header className="reader__hero">
            <div className="reader__hero-top">
              <span className="reader__kind mono">{t.catalog.modalKind}</span>
              <span className="reader__step mono">
                /{skill.n} · {skill.id}
              </span>
            </div>
            <h1 id="cat-modal-title" className="reader__title">
              {title}
            </h1>
            <p className="reader__lead">{desc}</p>
            <div className="reader__byline">
              <span className="reader__avatar" aria-hidden="true">
                {author.slice(0, 1).toUpperCase()}
              </span>
              <span className="reader__byline-name">{author}</span>
              <span className="reader__byline-sep" aria-hidden="true">
                ·
              </span>
              <span className="reader__byline-repo mono">{category}</span>
            </div>
          </header>

          <figure className="reader__cover">
            <img src={categoryCover(skill.c)} alt={`${category} — SkillAtlas catalog`} />
            <figcaption className="mono">
              <span>{skill.n}</span>
              <span>{category} · SKILLATLAS</span>
            </figcaption>
          </figure>

          <div className="reader__chips">
            <span className="reader__chip" style={{ '--lv': lvInfo.color } as CSSProperties}>
              <b className="mono">L{skill.lv}</b> {pickText(lvInfo.name, lang)}
            </span>
            <span className="reader__chip reader__chip--plain">{category}</span>
            {skill.f ? (
              <span className="reader__chip reader__chip--plain">{lang === 'zh' ? '目录精选' : 'Catalog pick'}</span>
            ) : null}
            {pop && <span className="reader__chip reader__chip--plain mono">{pop}</span>}
            {skill.u && (
              <a className="reader__chip reader__chip--link" href={skill.u} target="_blank" rel="noreferrer">
                {t.catalog.modalUrl}
                <ArrowUpRight size={13} />
              </a>
            )}
          </div>

          <div className="reader__body">
            <section className="reader__section">
              <h2>
                <span className="reader__sno mono">01</span>
                {t.catalog.modalWhat}
              </h2>
              {zhMissing && <p className="cat-modal__notice">{t.catalog.modalNoZh}</p>}
              <p className="reader__paragraph">{desc || '—'}</p>
              {showOriginal && skill.d && (
                <div className="cat-modal__original">
                  <span className="mono">{t.catalog.modalOriginal}</span>
                  <p>{skill.d.trim()}</p>
                </div>
              )}
            </section>

            <section className="reader__section">
              <h2>
                <span className="reader__sno mono">02</span>
                {t.catalog.modalInstall}
              </h2>
              {skill.i ? (
                <>
                  <div className="reader__cmd">
                    <Terminal size={16} className="reader__cmd-icon" aria-hidden="true" />
                    <code>{skill.i}</code>
                    <button
                      type="button"
                      className={cx('reader__cmd-copy', copiedCmd && 'is-done')}
                      onClick={() => copyCmd(skill.i!)}
                      aria-label={t.catalog.copyInstall}
                    >
                      {copiedCmd ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedCmd ? t.catalog.copied : t.catalog.copyInstall}</span>
                    </button>
                  </div>
                  <p className="reader__cmd-note">{t.catalog.modalInstallNote}</p>
                </>
              ) : (
                <p className="reader__paragraph cat-modal__muted">{t.catalog.modalNoInstall}</p>
              )}
            </section>

            {sources.length > 0 && (
              <section className="reader__section">
                <h2>
                  <span className="reader__sno mono">03</span>
                  {t.catalog.modalSources}
                </h2>
                <div className="cat-sources">
                  {sources.map((src) => (
                    <a key={src.code} className="cat-source" href={src.url} target="_blank" rel="noreferrer">
                      <span className="cat-source__mark mono" aria-hidden="true">
                        {src.code.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="cat-source__copy">
                        <strong>{src.name}</strong>
                        <em className="mono">{src.host}</em>
                      </span>
                      <ArrowUpRight size={14} />
                    </a>
                  ))}
                </div>
              </section>
            )}

            <aside className="reader__meta">
              <h2 className="mono">{t.catalog.modalMeta}</h2>
              <dl>
                <div>
                  <dt>{t.catalog.modalAuthor}</dt>
                  <dd>{author}</dd>
                </div>
                <div>
                  <dt>{t.catalog.originalName}</dt>
                  <dd className="mono">{skill.n}</dd>
                </div>
                <div>
                  <dt>{t.catalog.modalCategory}</dt>
                  <dd>{category}</dd>
                </div>
                <div>
                  <dt>{t.catalog.modalLevel}</dt>
                  <dd>
                    L{skill.lv} · {pickText(lvInfo.name, lang)}
                  </dd>
                </div>
                {pop && (
                  <div>
                    <dt>{t.catalog.modalPop}</dt>
                    <dd>{pop}</dd>
                  </div>
                )}
                {skill.pl && skill.pl.length > 0 && (
                  <div>
                    <dt>{t.catalog.modalPlatforms}</dt>
                    <dd>{skill.pl.join(' · ')}</dd>
                  </div>
                )}
                {skill.l && (
                  <div>
                    <dt>{t.catalog.modalLicense}</dt>
                    <dd>{skill.l}</dd>
                  </div>
                )}
                {skill.ver && (
                  <div>
                    <dt>{t.catalog.modalVersion}</dt>
                    <dd className="mono">{skill.ver}</dd>
                  </div>
                )}
                <div>
                  <dt>{t.catalog.modalId}</dt>
                  <dd className="mono">{skill.id}</dd>
                </div>
                {skill.u && (
                  <div>
                    <dt>{t.catalog.modalLink}</dt>
                    <dd>
                      <a href={skill.u} target="_blank" rel="noreferrer">
                        {skill.u.replace(/^https?:\/\//, '').slice(0, 54)}
                        {skill.u.length > 62 ? '…' : ''} <ExternalLink size={12} />
                      </a>
                    </dd>
                  </div>
                )}
                {skill.tg && skill.tg.length > 0 && (
                  <div>
                    <dt>{t.catalog.modalTags}</dt>
                    <dd className="reader__meta-tags">
                      {skill.tg.slice(0, 8).map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </aside>
          </div>

          {related.length > 0 && (
            <section className="reader__related">
              <div className="reader__related-head">
                <h2 className="mono">{t.catalog.modalRelated}</h2>
                <span className="mono">{category}</span>
              </div>
              <div className="reader__related-grid">
                {related.map((r) => (
                  <button key={r.id} type="button" className="related-card" onClick={() => onSelect(r.id)}>
                    <span className="related-card__thumb">
                      <img src={categoryCover(r.c)} alt="" loading="lazy" decoding="async" />
                    </span>
                    <span className="related-card__copy">
                      <span className="related-card__kicker mono">L{r.lv} · {r.a || 'catalog'}</span>
                      <span className="related-card__title">{catTitle(r, lang)}</span>
                      <span className="related-card__slug mono">{r.n}</span>
                    </span>
                    <ArrowUpRight size={16} className="related-card__arrow" />
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="reader__end">
            <span className="mono">{skill.id} · SKILLATLAS CATALOG · 17,735 SKILLS</span>
            <button type="button" className="btn btn--main btn--sm" onClick={close}>
              <ArrowLeft size={14} />
              <span>{t.catalog.modalEnd}</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  )
}
