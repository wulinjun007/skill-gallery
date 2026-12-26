import { Moon, Sun } from 'lucide-react'
import type { Copy } from '../i18n'
import { cx, scrollToId, useActiveSection, useScrollProgress } from '../lib'
import type { Lang, Theme } from '../types'

interface Props {
  lang: Lang
  theme: Theme
  t: Copy
  onToggleTheme: () => void
}

const RAIL = [
  { id: 'method', no: '01', zh: '方法', en: 'Method' },
  { id: 'gallery', no: '02', zh: '画廊', en: 'Gallery' },
  { id: 'index', no: '03', zh: '全库', en: 'Index' },
  { id: 'origins', no: '04', zh: '来源', en: 'Origins' },
]

function Rail({ lang, active }: { lang: Lang; active: string }) {
  const progress = useScrollProgress()
  return (
    <aside className="rail" aria-label={lang === 'zh' ? '页面进度' : 'Page progress'}>
      <span className="rail__line" aria-hidden="true">
        <i style={{ transform: `scaleY(${Math.max(0.02, progress)})` }} />
      </span>
      <ul>
        {RAIL.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              className={cx('rail__item', active === r.id && 'is-current')}
              onClick={() => scrollToId(r.id)}
              aria-label={`${r.no} ${lang === 'zh' ? r.zh : r.en}`}
            >
              <span className="rail__tick" aria-hidden="true" />
              <span className="rail__label mono">
                {r.no} {lang === 'zh' ? r.zh : r.en}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function Chrome({ lang, theme, t, onToggleTheme }: Props) {
  const active = useActiveSection(['method', 'gallery', 'index', 'origins'])
  return (
    <>
      <Rail lang={lang} active={active} />
      <button
        type="button"
        className="theme-fab"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? t.theme.toLight : t.theme.toDark}
        title={theme === 'dark' ? t.theme.toLight : t.theme.toDark}
      >
        <span className="theme-fab__ring" aria-hidden="true" />
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </>
  )
}
