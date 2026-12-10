import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnnounceBar } from './AnnounceBar'
import { SiteHeader } from './SiteHeader'
import { Footer } from './Footer'
import { useReveal } from '../hooks/useReveal'

const TITLES: Record<string, string> = {
  '/': 'BRIEFED · Your AI, briefed on the trenches.',
  '/tools': 'Tools and playground · BRIEFED',
  '/guides': 'Guides · BRIEFED',
  '/developers': 'Add to Claude · BRIEFED',
}

/** Scrolls to #hash targets after navigation, otherwise to the top. */
export function useScrollRestore() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.title = TITLES[pathname] ?? 'BRIEFED'
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      let tries = 0
      const tick = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        else if (tries++ < 20) setTimeout(tick, 50)
      }
      tick()
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [pathname, hash])
}

export function SiteLayout() {
  useScrollRestore()
  useReveal()
  return (
    <>
      <AnnounceBar />
      <SiteHeader />
      <Outlet />
      <Footer />
    </>
  )
}
