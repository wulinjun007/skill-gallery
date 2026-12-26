import { ArrowUp, ArrowUpRight, Check, Copy, Github, Terminal } from 'lucide-react'
import type { Copy as CopyText } from '../i18n'
import { cx, scrollToId, useCopy } from '../lib'
import type { Lang } from '../types'

interface Props {
  lang: Lang
  t: CopyText
}

const QUICK = 'npx skills add mattpocock/skills --skill grilling'

export function Footer({ lang, t }: Props) {
  const [copied, copy] = useCopy()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta" data-reveal>
          <div className="footer__cta-glow" aria-hidden="true" />
          <div className="footer__cta-grid" aria-hidden="true" />
          <span className="footer__cta-eyebrow mono">{t.footer.installLabel}</span>
          <h2 className="footer__cta-title">
            <span>{t.footer.titleA}</span>
            <span className="is-muted">{t.footer.titleB}</span>
          </h2>
          <p className="footer__cta-desc">{t.footer.desc}</p>

          <div className="footer__cmd">
            <Terminal size={16} aria-hidden="true" />
            <code>{QUICK}</code>
            <button type="button" className={cx('footer__cmd-copy', copied && 'is-done')} onClick={() => copy(QUICK)} aria-label={t.reader.copyInstall}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? t.reader.copied : t.reader.copyInstall}</span>
            </button>
          </div>

          <div className="footer__cta-actions">
            <button type="button" className="btn btn--main btn--capsule" onClick={() => scrollToId('gallery')}>
              <span>{t.footer.browse}</span>
              <ArrowUpRight size={16} className="btn__arrow" />
            </button>
            <a className="btn btn--ghost btn--capsule" href="https://github.com/wulinjun007/skill-gallery" target="_blank" rel="noreferrer">
              <Github size={16} />
              <span>{t.footer.repo}</span>
            </a>
          </div>
        </div>

        <div className="footer__watermark" aria-hidden="true">
          {t.footer.watermark}
        </div>

        <div className="footer__bottom">
          <div className="footer__bottom-brand">
            <span className="footer__dot" aria-hidden="true" />
            <span className="mono">SKILL GALLERY · 2026</span>
          </div>
          <p className="footer__credit">{t.footer.credit}</p>
          <div className="footer__bottom-links">
            <span className="mono">{t.footer.design}</span>
            <button
              type="button"
              className="footer__top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label={lang === 'zh' ? '回到顶部' : 'Back to top'}
            >
              <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
