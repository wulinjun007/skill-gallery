import { useEffect } from 'react'
import { Catalog } from './components/Catalog'
import { Chrome } from './components/Chrome'
import { Footer } from './components/Footer'
import { Gallery } from './components/Gallery'
import { Hero } from './components/Hero'
import { Method } from './components/Method'
import { Nav } from './components/Nav'
import { Origins } from './components/Origins'
import { Reader } from './components/Reader'
import { RepoIndex } from './components/RepoIndex'
import { Spotlight } from './components/Spotlight'
import { getCopy } from './i18n'
import { useLang, useOpenSkill, useRevealObserver, useTheme } from './lib'

export default function App() {
  const { theme, toggle } = useTheme()
  const { lang, setLang } = useLang()
  const t = getCopy(lang)
  const [openSlug, setOpenSlug] = useOpenSkill()

  useRevealObserver([lang])

  useEffect(() => {
    if (openSlug) return
    document.title = lang === 'zh' ? 'Skill Gallery · 精品 AI 技能图鉴' : 'Skill Gallery · Curated AI Skill Atlas'
  }, [lang, openSlug])

  return (
    <>
      <a className="skip-link" href="#gallery">
        {lang === 'zh' ? '跳到精品画廊' : 'Skip to gallery'}
      </a>
      <Nav lang={lang} onLang={setLang} theme={theme} t={t} />
      <main id="main">
        <Hero lang={lang} theme={theme} t={t} onOpen={setOpenSlug} />
        <Method lang={lang} t={t} onOpen={setOpenSlug} />
        <Spotlight lang={lang} t={t} onOpen={setOpenSlug} />
        <RepoIndex lang={lang} t={t} onOpen={setOpenSlug} />
        <Gallery lang={lang} t={t} onOpen={setOpenSlug} />
        <Catalog lang={lang} t={t} />
        <Origins lang={lang} t={t} />
      </main>
      <Footer lang={lang} t={t} />
      <Chrome lang={lang} theme={theme} t={t} onToggleTheme={toggle} />
      <Reader slug={openSlug} lang={lang} t={t} onOpen={setOpenSlug} />
    </>
  )
}
