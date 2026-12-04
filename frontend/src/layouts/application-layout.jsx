import { useEffect, useState } from 'react'
import { Bell, ExternalLink, Menu, Settings2, UserRound, X } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/sidebar.jsx'
import { NavigationSearch } from '@/components/layout/navigation-search.jsx'
import { ThemeToggle } from '@/components/common/theme-toggle.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Breadcrumbs } from '@/components/ui/breadcrumbs.jsx'
import { Button } from '@/components/ui/button.jsx'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.jsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx'
import { useLocalStorage } from '@/hooks/use-local-storage.js'
import { routeLabel } from '@/constants/navigation.js'
import { cn } from '@/lib/utils.js'
import { useAuth } from '@/contexts/auth-context.js'
import { toast } from 'sonner'

export function ApplicationLayout() {
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useLocalStorage('agile.sidebar-collapsed', false)
  const [mobilePath, setMobilePath] = useState(null)
  const { pathname } = useLocation()
  const mobileOpen = mobilePath === pathname
  const setMobileOpen = (open) => setMobilePath(open ? pathname : null)
  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    const closeOnResize = () => setMobilePath(null)
    media.addEventListener('change', closeOnResize)
    return () => media.removeEventListener('change', closeOnResize)
  }, [])
  const breadcrumbs = [
    { label: 'Workspace', to: '/app/dashboard' },
    { label: routeLabel(pathname) || 'Page not found' },
  ]
  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only z-70 rounded-lg bg-card p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <div
        data-testid="desktop-sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden border-r transition-[width] duration-200 md:block',
          collapsed ? 'w-[76px]' : 'w-64',
        )}
      >
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      </div>
      <div
        className={cn(
          'min-w-0 transition-[margin] duration-200',
          collapsed ? 'md:ml-[76px]' : 'md:ml-64',
        )}
      >
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open workspace navigation"
                >
                  <Menu />
                </Button>
              </DialogTrigger>
              <DialogContent
                className="left-0 top-0 h-dvh max-h-dvh w-72 max-w-[calc(100%-2rem)] translate-x-0 translate-y-0 rounded-none p-0"
                showClose={false}
              >
                <DialogTitle className="sr-only">Workspace navigation</DialogTitle>
                <DialogDescription className="sr-only">
                  Choose a workspace page. Press Escape to close.
                </DialogDescription>
                <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
                <DialogClose asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-4 size-8"
                    aria-label="Close workspace navigation"
                  >
                    <X />
                  </Button>
                </DialogClose>
              </DialogContent>
            </Dialog>
            <Breadcrumbs items={breadcrumbs} />
            <Badge variant="outline" className="hidden sm:inline-flex">
              Workspace
            </Badge>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <NavigationSearch />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notifications">
                  <Bell />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-5 text-center">
                  <Bell className="mx-auto mb-3 size-5 text-muted-foreground" />
                  <p className="text-sm font-medium">A quiet corner for updates</p>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    Workspace notifications will appear here when your projects are connected.
                  </p>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label="Open profile menu"
                >
                  <Avatar name={user.fullName} src={user.profileImageUrl} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user.fullName}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/app/profile">
                    <UserRound />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/app/settings">
                    <Settings2 />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/">
                    <ExternalLink />
                    Visit public site
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => logout().catch((error) => toast.error(error.message))}
                >
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main id="main-content" className="min-w-0 fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
