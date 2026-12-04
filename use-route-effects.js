import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { publicMetadata } from '@/constants/public-metadata.js'
import { routeLabel } from '@/constants/navigation.js'

function updateMeta(attribute, name, content) {
  let meta = document.head.querySelector(`meta[${attribute}="${name}"]`)
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute(attribute, name)
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', content)
}

export function useRouteEffects() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
    const metadata = publicMetadata[normalizedPath] || {
      title: `${routeLabel(normalizedPath) || (normalizedPath === '/app' ? 'Workspace' : normalizedPath === '/development/status' ? 'Development Status' : 'Page Not Found')} | AI Product & Agile Development Manager`,
      description:
        'Explore the AI Product & Agile Development Manager interface and its shared product and Agile planning experience.',
    }
    document.title = metadata.title
    updateMeta('name', 'description', metadata.description)
    updateMeta('property', 'og:title', metadata.title)
    updateMeta('property', 'og:description', metadata.description)
    updateMeta('property', 'og:type', 'website')
  }, [pathname])

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    let targetId
    try {
      targetId = decodeURIComponent(hash.slice(1))
    } catch {
      return
    }
    const scrollToTarget = () => {
      const target = document.getElementById(targetId)
      if (!target) return false
      target.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      })
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true })
      return true
    }
    if (scrollToTarget()) return
    // Destination sections can appear after a lazy route finishes loading.
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect()
    })
    observer.observe(document.body, { childList: true, subtree: true })
    const timeout = setTimeout(() => observer.disconnect(), 5000)
    return () => {
      observer.disconnect()
      clearTimeout(timeout)
    }
  }, [pathname, hash])
}
