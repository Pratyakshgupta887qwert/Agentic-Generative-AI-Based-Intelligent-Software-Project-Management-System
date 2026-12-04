import { useEffect, useMemo, useState } from 'react'
import { ThemeContext } from '@/contexts/theme-context.js'
import { useMediaQuery } from '@/hooks/use-media-query.js'

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('agile.theme')
      return ['light', 'dark', 'system'].includes(saved) ? saved : 'light'
    } catch {
      return 'light'
    }
  })
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
    document.documentElement.style.colorScheme = resolvedTheme
    try {
      localStorage.setItem('agile.theme', theme)
    } catch {
      /* Theme switching works without persistent storage. */
    }
  }, [theme, resolvedTheme])
  const value = useMemo(() => ({ theme, setTheme, resolvedTheme }), [theme, resolvedTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
