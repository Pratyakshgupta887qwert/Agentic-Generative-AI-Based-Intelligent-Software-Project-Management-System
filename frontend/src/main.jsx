import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@/index.css'
import App from '@/App.jsx'
import { ThemeProvider } from '@/contexts/theme-provider.jsx'
import { TooltipProvider } from '@/components/ui/tooltip.jsx'
import { Toaster } from '@/components/ui/toaster.jsx'
import { AuthProvider } from '@/contexts/auth-provider.jsx'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 10000, retry: false } },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <TooltipProvider delayDuration={300}>
            <AuthProvider>
              <App />
            </AuthProvider>
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
