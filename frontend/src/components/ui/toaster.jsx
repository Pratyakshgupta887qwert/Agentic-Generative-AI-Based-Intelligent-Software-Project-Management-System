import { Toaster as SonnerToaster } from 'sonner'
import { useTheme } from '@/hooks/use-theme.js'

export function Toaster() {
  const { resolvedTheme } = useTheme()
  return (
    <SonnerToaster
      theme={resolvedTheme}
      position="bottom-right"
      richColors
      closeButton
      visibleToasts={3}
      toastOptions={{ style: { fontFamily: 'var(--font-sans)' } }}
    />
  )
}
