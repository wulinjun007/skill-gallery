import { useMemo, useState } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import type { Copy } from '../i18n'
import { COLLECTIONS, GALLERY, LEVEL_INFO, pickText } from '../data/gallery'
import { fmt } from '../i18n'
import { cx } from '../lib'
import type { Collection, Lang, SkillItem } from '../types'
import { PosterCard } from './PosterCard'
import { SectionHead } from './SectionHead'

interface Props {
  lang: Lang
  t: Copy
  onOpen: (slug: string) => void
}

const PAGE = 12
type SourceKey = 'all' | 'method' | 'atlas'

function matches(s: SkillItem, q: string): boolean {
  if (!q) return true
  const hay = [s.slug, s.title.zh, s.title.en, s.desc.zh, s.desc.en, s.kicker.zh, s.kicker.en, s.author, s.repo, ...s.tags, ...(s.tagsEn || [])]
    .join(' ')
    .toLowerCase()
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term))
}

export function Gallery({ lang, t, onOpen }: Props) {
  const [source, setSource] = useState<SourceKey>('all')
  const [col, setCol] = useState<'all' | Collection>('all')
  const [level, setLevel] = useState<'all' | number>('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const sourceCounts = useMemo(
    () => ({
      all: GALLERY.length,
      method: GALLERY.filter((s) => s.core).length,
      atlas: GALLERY.filter((s) => !s.core).length,
    }),
    [],
  )

  const sourceItems = useMemo(
    () => GALLERY.filter((s) => (source === 'all' ? true : source === 'method' ? s.core : !s.core)),
    [source],
  )

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: sourceItems.length }
    for (const s of sourceItems) map[s.collection] = (map[s.collection] || 0) + 1
    return map
  }, [sourceItems])

  const filtered = useMemo(() => {
    return sourceItems.filter((s) => {
      if (col !== 'all' && s.collection !== col) return false
      if (level !== 'all' && s.level !== level) return false
      return matches(s, query)
    })
  }, [sourceItems, col, level, query])

  const shown = filtered.slice(0, limit)
  const remaining = filtered.length - shown.length
  const hasFilter = source !== 'all' || col !== 'all' || level !== 'all' || query.trim() !== ''

  const reset = () => {
    setSource('all')
    setCol('all')
    setLevel('all')
    setQuery('')
    setLimit(PAGE)
  }

  const pickSource = (next: SourceKey) => {
    setSource(next)
    setCol('all')
    setLimit(PAGE)
  }

  const sources: { key: SourceKey; label: string; n: number }[] = [
    { key: 'all', label: t.gallery.sourceAll, n: sourceCounts.all },
    { key: 'method', label: t.gallery.sourceMethod, n: sourceCounts.method },
    { key: 'atlas', label: t.gallery.sourceAtlas, n: sourceCounts.atlas },
  ]

  return (
    <section className="section gallery" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <SectionHead eyebrow={t.gallery.eyebrow} titleA={t.gallery.titleA} titleB={t.gallery.titleB} desc={t.gallery.desc} id="gallery-title" />

        <div className="gallery__source" data-reveal>
          <span className="gallery__source-label mono">{t.gallery.sourceLabel}</span>
          <div className="repo-tabs gallery__source-tabs" role="tablist" aria-label={t.gallery.sourceLabel}>
            {sources.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={source === item.key}
                className={cx('repo-tab', source === item.key && 'is-active')}
                onClick={() => pickSource(item.key)}
              >
                <span>{item.label}</span>
                <em className="mono">{item.n}</em>
              </button>
            ))}
          </div>
        </div>

        <div className="gallery__toolbar" data-reveal>
          <div className="filter-chips" role="tablist" aria-label={t.gallery.eyebrow}>
            {COLLECTIONS.filter((c) => c.key === 'all' || (counts[c.key] || 0) > 0).map((c) => {
              const active = col === c.key
              return (
                <button
                  key={c.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={cx('filter-chip', active && 'is-active')}
                  onClick={() => {
                    setCol(c.key)
                    setLimit(PAGE)
                  }}
                >
                  <span>{pickText(c.label, lang)}</span>
                  <em className="mono">{counts[c.key] ?? 0}</em>
                </button>
              )
            })}
          </div>

          <div className="gallery__tools">
            <label className="select-wrap">
              <span className="sr-only">{t.gallery.levelAll}</span>
              <select
                value={level}
                onChange={(e) => {
                  const v = e.target.value
                  setLevel(v === 'all' ? 'all' : Number(v))
                  setLimit(PAGE)
                }}
                aria-label={t.gallery.levelAll}
              >
                <option value="all">{t.gallery.levelAll}</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    L{n} · {pickText(LEVEL_INFO[n].name, lang)}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>

            <label className="search-box">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                placeholder={t.gallery.search}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setLimit(PAGE)
                }}
                aria-label={t.gallery.search}
              />
              {query && (
                <button
                  type="button"
                  className="search-box__clear"
                  aria-label={t.gallery.reset}
                  onClick={() => {
                    setQuery('')
                    setLimit(PAGE)
                  }}
                >
                  <X size={13} />
                </button>
              )}
            </label>
          </div>
        </div>

        <div className="gallery__count mono" aria-live="polite" data-reveal>
          <span>
            {shown.length} / {filtered.length} {t.gallery.count}
          </span>
          {hasFilter && (
            <button type="button" className="link-btn" onClick={reset}>
              {t.gallery.reset}
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <p className="empty__title">{t.gallery.empty}</p>
            <p className="empty__hint">{t.gallery.emptyHint}</p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
              {t.gallery.reset}
            </button>
          </div>
        ) : (
          <>
            <div className="poster-grid">
              {shown.map((s, i) => (
                <PosterCard key={s.slug} skill={s} lang={lang} index={GALLERY.indexOf(s)} openLabel={t.gallery.open} onOpen={onOpen} delay={(i % 3) * 70} />
              ))}
            </div>
            <div className="gallery__more">
              {remaining > 0 ? (
                <button type="button" className="btn btn--ghost btn--capsule" onClick={() => setLimit((n) => n + PAGE)}>
                  <span>{t.gallery.loadMore}</span>
                  <span className="btn__count mono">{fmt(t.gallery.moreCount, remaining)}</span>
                </button>
              ) : (
                <span className="gallery__done mono">{t.gallery.allShown}</span>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
