import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { Copy } from '../i18n'
import { fmt } from '../i18n'
import { EXTRA } from '../data/gallery'
import { cx } from '../lib'
import type { Lang } from '../types'
import { PosterCard } from './PosterCard'
import { SectionHead } from './SectionHead'

interface Props {
  lang: Lang
  t: Copy
  onOpen: (slug: string) => void
}

const PAGE = 12
type Tab = 'all' | 'matt' | 'pstack'

export function RepoIndex({ lang, t, onOpen }: Props) {
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const counts = useMemo(() => {
    const c = { all: EXTRA.length, matt: 0, pstack: 0 }
    for (const s of EXTRA) {
      if (s.origin === 'matt') c.matt++
      else if (s.origin === 'pstack') c.pstack++
    }
    return c
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return EXTRA.filter((s) => {
      if (tab !== 'all' && s.origin !== tab) return false
      if (!q) return true
      const hay = `${s.slug} ${s.title.en} ${s.title.zh} ${s.desc.en} ${s.repo}`.toLowerCase()
      return q
        .split(/\s+/)
        .every((term) => hay.includes(term))
    })
  }, [tab, query])

  const shown = filtered.slice(0, limit)
  const remaining = filtered.length - shown.length

  const tabs: { key: Tab; label: string; n: number }[] = [
    { key: 'all', label: t.index.all, n: counts.all },
    { key: 'matt', label: t.index.matt, n: counts.matt },
    { key: 'pstack', label: t.index.pstack, n: counts.pstack },
  ]

  return (
    <section className="section repo-index" id="index" aria-labelledby="index-title">
      <div className="container">
        <SectionHead eyebrow={t.index.eyebrow} titleA={t.index.titleA} titleB={t.index.titleB} desc={t.index.desc} id="index-title" />

        <div className="repo-toolbar" data-reveal>
          <div className="repo-tabs" role="tablist" aria-label={t.index.all}>
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                className={cx('repo-tab', tab === item.key && 'is-active')}
                onClick={() => {
                  setTab(item.key)
                  setLimit(PAGE)
                }}
              >
                <span>{item.label}</span>
                <em className="mono">{item.n}</em>
              </button>
            ))}
          </div>

          <label className="search-box search-box--wide">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder={t.index.search}
              onChange={(e) => {
                setQuery(e.target.value)
                setLimit(PAGE)
              }}
              aria-label={t.index.search}
            />
            {query && (
              <button type="button" className="search-box__clear" aria-label={t.index.all} onClick={() => setQuery('')}>
                <X size={13} />
              </button>
            )}
          </label>
        </div>

        <p className="repo-note">{t.index.note}</p>

        {filtered.length === 0 ? (
          <div className="empty">
            <p className="empty__title">{t.index.empty}</p>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setTab('all')
                setQuery('')
                setLimit(PAGE)
              }}
            >
              {t.gallery.reset}
            </button>
          </div>
        ) : (
          <>
            <div className="poster-grid poster-grid--compact">
              {shown.map((s, i) => (
                <PosterCard
                  key={s.slug}
                  skill={s}
                  lang={lang}
                  index={EXTRA.indexOf(s)}
                  openLabel={t.gallery.open}
                  onOpen={onOpen}
                  delay={(i % 4) * 50}
                  compact
                />
              ))}
            </div>
            <div className="gallery__more">
              {remaining > 0 ? (
                <button type="button" className="btn btn--ghost btn--capsule" onClick={() => setLimit((n) => n + PAGE)}>
                  <span>{t.index.loadMore}</span>
                  <span className="btn__count mono">{fmt(t.index.moreCount, remaining)}</span>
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
