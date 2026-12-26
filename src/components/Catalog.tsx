import { useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react'
import { ArrowUpRight, Check, ChevronDown, Copy, Database, RefreshCw, Search, X } from 'lucide-react'
import type { Copy as CopyText } from '../i18n'
import { fmtVars } from '../i18n'
import { LEVEL_INFO, pickText } from '../data/gallery'
import {
  CATALOG_SOURCES,
  CAT_ORDER,
  SOURCE_BY_CODE,
  catDesc,
  catHasZh,
  catLabel,
  catTitle,
  categoryCover,
  formatCompact,
  formatFull,
  loadCatalog,
  parseCatalogHash,
  popLabel,
  type CatalogFile,
  type CatalogSkill,
} from '../data/catalog'
import { copyText, cx } from '../lib'
import type { Lang } from '../types'
import { CatalogModal } from './CatalogModal'
import { SectionHead } from './SectionHead'

interface Props {
  lang: Lang
  t: CopyText
}

const PAGE = 12
type SortKey = 'popular' | 'name'
type LoadState = { status: 'idle' | 'loading' | 'ready' | 'error'; data: CatalogFile | null }

export function Catalog({ lang, t }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [state, setState] = useState<LoadState>({ status: 'idle', data: null })
  const [wantLoad, setWantLoad] = useState(() => Boolean(parseCatalogHash(window.location.hash)))
  const [openId, setOpenId] = useState<string | null>(() => parseCatalogHash(window.location.hash))

  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [cat, setCat] = useState('all')
  const [lv, setLv] = useState<'all' | number>('all')
  const [src, setSrc] = useState('all')
  const [sort, setSort] = useState<SortKey>('popular')
  const [limit, setLimit] = useState(PAGE)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const copyTimer = useRef<number | null>(null)

  useEffect(() => {
    if (wantLoad) return
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setWantLoad(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWantLoad(true)
          io.disconnect()
        }
      },
      { rootMargin: '900px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [wantLoad])

  useEffect(() => {
    if (!wantLoad || state.status !== 'idle') return
    setState({ status: 'loading', data: null })
    loadCatalog()
      .then((data) => setState({ status: 'ready', data }))
      .catch(() => setState({ status: 'error', data: null }))
  }, [wantLoad, state.status])

  useEffect(() => {
    const sync = () => setOpenId(parseCatalogHash(window.location.hash))
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  useEffect(() => {
    setLimit(PAGE)
  }, [cat, lv, src, sort, deferredQuery])

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
    },
    [],
  )

  const skills = state.data?.skills ?? []
  const meta = state.data?.meta

  const catCounts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const c of meta?.categories ?? []) m[c.key] = c.count
    return m
  }, [meta])

  const srcCounts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const s of meta?.sources ?? []) m[s.code] = s.count
    return m
  }, [meta])

  const lvCounts = useMemo(() => {
    const m: Record<number, number> = {}
    for (const l of meta?.levels ?? []) m[l.level] = l.count
    return m
  }, [meta])

  const skillsById = useMemo(() => {
    const m = new Map<string, CatalogSkill>()
    for (const s of skills) m.set(s.id, s)
    return m
  }, [skills])

  const q = deferredQuery.trim().toLowerCase()

  const filtered = useMemo(() => {
    if (!skills.length) return []
    const tokens = q.split(/\s+/).filter(Boolean)
    const out = skills.filter((s) => {
      if (cat !== 'all' && s.c !== cat) return false
      if (lv !== 'all' && s.lv !== lv) return false
      if (src !== 'all' && !(s.s || []).includes(src)) return false
      if (!tokens.length) return true
      const hay = `${s.n} ${s.t} ${s.tz || ''} ${s.a || ''} ${s.d || ''} ${s.dz || ''} ${(s.tg || []).join(' ')} ${s.c}`.toLowerCase()
      return tokens.every((tok) => hay.includes(tok))
    })
    if (sort === 'name') out.sort((a, b) => a.t.localeCompare(b.t, 'en'))
    else out.sort((a, b) => (b.p || 0) - (a.p || 0))
    return out
  }, [skills, cat, lv, src, sort, q])

  const shown = filtered.slice(0, limit)
  const remaining = filtered.length - shown.length
  const hasFilter = cat !== 'all' || lv !== 'all' || src !== 'all' || query.trim() !== '' || sort !== 'popular'

  const reset = () => {
    setCat('all')
    setLv('all')
    setSrc('all')
    setSort('popular')
    setQuery('')
  }

  const retry = () => {
    setState({ status: 'idle', data: null })
    setWantLoad(true)
  }

  const openSkill = (id: string) => {
    setOpenId(id)
    try {
      history.pushState(null, '', `#/catalog/${id}`)
    } catch {
      /* ignore */
    }
  }

  const selectRelated = (id: string) => {
    setOpenId(id)
    try {
      history.replaceState(null, '', `#/catalog/${id}`)
    } catch {
      /* ignore */
    }
  }

  const closeModal = () => {
    if (parseCatalogHash(window.location.hash)) {
      try {
        history.pushState(null, '', window.location.pathname + window.location.search)
      } catch {
        /* ignore */
      }
    }
    setOpenId(null)
  }

  const onCardCopy = async (e: ReactMouseEvent, s: CatalogSkill) => {
    e.stopPropagation()
    if (!s.i) return
    const ok = await copyText(s.i)
    if (!ok) return
    setCopiedId(s.id)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopiedId(null), 1600)
  }

  const openSkillItem = openId ? skillsById.get(openId) : undefined

  return (
    <section className="section catalog" id="catalog" aria-labelledby="catalog-title">
      <div className="container">
        <SectionHead eyebrow={t.catalog.eyebrow} titleA={t.catalog.titleA} titleB={t.catalog.titleB} desc={t.catalog.desc} id="catalog-title" />

        <div className="catalog__provenance" data-reveal>
          <div className="catalog__provenance-copy">
            <span className="catalog__seal mono">
              <Database size={12} aria-hidden="true" />
              {t.catalog.seal}
            </span>
            <p>{t.catalog.provenance}</p>
          </div>
          <div className="catalog__provenance-stats">
            <div>
              <b>17,735</b>
              <span>{t.catalog.statSkills}</span>
            </div>
            <div>
              <b>24</b>
              <span>{t.catalog.statSources}</span>
            </div>
            <div>
              <b>14</b>
              <span>{t.catalog.statCats}</span>
            </div>
            <div>
              <b>L1–L5</b>
              <span>{t.catalog.statLevels}</span>
            </div>
          </div>
        </div>

        <div className="catalog-console" ref={rootRef} data-reveal>
          <div className="catalog__console-head">
            <span className="catalog__console-title mono">
              <span className="catalog__console-dot" aria-hidden="true" />
              SKILLATLAS · PUBLIC CATALOG
            </span>
            <span className="catalog__console-meta mono">17,735 SKILLS · 24 SOURCES · 14 CATEGORIES</span>
          </div>

          <div className="catalog__bar">
            <label className="search-box catalog__search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                placeholder={t.catalog.search}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t.catalog.search}
              />
              {query && (
                <button type="button" className="search-box__clear" aria-label={t.catalog.reset} onClick={() => setQuery('')}>
                  <X size={13} />
                </button>
              )}
            </label>

            <div className="catalog__selects">
              <label className="select-wrap">
                <span className="sr-only">{t.catalog.allCats}</span>
                <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label={t.catalog.allCats}>
                  <option value="all">
                    {t.catalog.allCats} · {formatFull(meta?.total ?? 17735)}
                  </option>
                  {CAT_ORDER.map((key) => (
                    <option key={key} value={key}>
                      {catLabel(key, lang)}
                      {catCounts[key] ? ` · ${formatFull(catCounts[key])}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>

              <label className="select-wrap">
                <span className="sr-only">{t.catalog.allLevels}</span>
                <select
                  value={lv}
                  onChange={(e) => setLv(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  aria-label={t.catalog.allLevels}
                >
                  <option value="all">{t.catalog.allLevels}</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      L{n} · {pickText(LEVEL_INFO[n].name, lang)}
                      {lvCounts[n] ? ` · ${formatFull(lvCounts[n])}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>

              <label className="select-wrap catalog__source-select">
                <span className="sr-only">{t.catalog.allSources}</span>
                <select value={src} onChange={(e) => setSrc(e.target.value)} aria-label={t.catalog.allSources}>
                  <option value="all">{t.catalog.allSources} · 24</option>
                  {CATALOG_SOURCES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                      {srcCounts[s.code] ? ` · ${formatFull(srcCounts[s.code])}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>

              <label className="select-wrap">
                <span className="sr-only">{t.catalog.sortPopular}</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label={t.catalog.sortPopular}>
                  <option value="popular">{t.catalog.sortPopular}</option>
                  <option value="name">{t.catalog.sortName}</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>
            </div>
          </div>

          <div className="catalog__meta">
            <span className="mono" aria-live="polite">
              {state.status === 'ready'
                ? fmtVars(t.catalog.showing, {
                    shown: formatFull(shown.length),
                    matched: formatFull(filtered.length),
                  })
                : t.catalog.eyebrow}
            </span>
            {state.status === 'ready' && hasFilter && (
              <button type="button" className="link-btn" onClick={reset}>
                {t.catalog.reset}
              </button>
            )}
          </div>

          {state.status === 'loading' || state.status === 'idle' ? (
            <div className="catalog__state">
              <div className="catalog__skeleton" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="catalog-skel">
                    <span className="catalog-skel__thumb" />
                    <span className="catalog-skel__lines">
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                ))}
              </div>
              <p className="catalog__state-title">{t.catalog.loading}</p>
              <p className="catalog__state-hint">{t.catalog.loadingHint}</p>
            </div>
          ) : state.status === 'error' ? (
            <div className="catalog__state">
              <p className="catalog__state-title">{t.catalog.error}</p>
              <button type="button" className="btn btn--ghost btn--sm" onClick={retry}>
                <RefreshCw size={14} />
                <span>{t.catalog.retry}</span>
              </button>
            </div>
          ) : (
            <>
              <p className="catalog__note">{t.catalog.zhNote}</p>
              {filtered.length === 0 ? (
                <div className="empty">
                  <p className="empty__title">{t.catalog.empty}</p>
                  <p className="empty__hint">{t.catalog.emptyHint}</p>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
                    {t.catalog.reset}
                  </button>
                </div>
              ) : (
                <>
                  <div className="catalog-list">
                    {shown.map((s, i) => {
                      const info = LEVEL_INFO[s.lv] || LEVEL_INFO[1]
                      const title = catTitle(s, lang)
                      const desc = catDesc(s, lang)
                      const pop = s.p && s.pk ? `${popLabel(s.pk, lang)} ${formatCompact(s.p)}` : ''
                      const srcNames = (s.s || []).slice(0, 2).map((code) => SOURCE_BY_CODE[code]?.name || code)
                      const moreSrc = Math.max(0, (s.s || []).length - 2)
                      return (
                        <article
                          key={s.id}
                          className="catalog-card"
                          data-reveal
                          style={{ '--d': `${(i % 2) * 60}ms` } as CSSProperties}
                          onClick={() => openSkill(s.id)}
                        >
                          <button
                            type="button"
                            className="catalog-card__thumb"
                            onClick={(e) => {
                              e.stopPropagation()
                              openSkill(s.id)
                            }}
                            aria-label={`${t.catalog.open}: ${title}`}
                          >
                            <img src={categoryCover(s.c)} alt="" loading="lazy" decoding="async" />
                            <span className="catalog-card__level" style={{ '--lv': info.color } as CSSProperties}>
                              <b className="mono">L{s.lv}</b>
                              {pickText(info.short, lang)}
                            </span>
                          </button>

                          <div className="catalog-card__body">
                            <div className="catalog-card__top">
                              <h3 className="catalog-card__title">{title}</h3>
                              <span className="catalog-card__cat mono">{catLabel(s.c, lang)}</span>
                            </div>
                            <div className="catalog-card__sub mono">
                              <span>{s.a || '—'}</span>
                              <i aria-hidden="true">·</i>
                              <span className="catalog-card__name">{s.n}</span>
                              {lang === 'zh' && !catHasZh(s) && (
                                <em className="catalog-card__en" title={t.catalog.modalNoZh}>
                                  英文原文
                                </em>
                              )}
                            </div>
                            <p className="catalog-card__desc">{desc}</p>
                            <div className="catalog-card__foot">
                              {pop && <span className="catalog-card__pop mono">{pop}</span>}
                              <span className="catalog-card__srcs mono">
                                {srcNames.join(' · ')}
                                {moreSrc > 0 ? ` +${moreSrc}` : ''}
                              </span>
                              {s.i && (
                                <button
                                  type="button"
                                  className={cx('catalog-card__copy', copiedId === s.id && 'is-done')}
                                  onClick={(e) => onCardCopy(e, s)}
                                  aria-label={t.catalog.copyInstall}
                                >
                                  {copiedId === s.id ? <Check size={13} /> : <Copy size={13} />}
                                  <span>{copiedId === s.id ? t.catalog.copied : t.catalog.copyInstall}</span>
                                </button>
                              )}
                              <span className="catalog-card__arrow" aria-hidden="true">
                                <ArrowUpRight size={15} />
                              </span>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>

                  <div className="gallery__more">
                    {remaining > 0 ? (
                      <button type="button" className="btn btn--ghost btn--capsule" onClick={() => setLimit((n) => n + PAGE)}>
                        <span>{t.catalog.loadMore}</span>
                        <span className="btn__count mono">{fmtVars(t.catalog.moreCount, { n: formatFull(remaining) })}</span>
                      </button>
                    ) : (
                      <span className="gallery__done mono">17,735 · SKILLATLAS</span>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {openSkillItem && state.data && (
        <CatalogModal
          skill={openSkillItem}
          all={state.data.skills}
          lang={lang}
          t={t}
          onClose={closeModal}
          onSelect={selectRelated}
        />
      )}
    </section>
  )
}
