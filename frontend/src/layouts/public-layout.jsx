import { useState } from 'react'
import { ArrowUpRight, Menu } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Brand } from '@/components/layout/brand.jsx'
import { ThemeToggle } from '@/components/common/theme-toggle.jsx'
import { Button } from '@/components/ui/button.jsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.jsx'
import { footerNavigation, publicNavigation } from '@/constants/navigation.js'
import { cn } from '@/lib/utils.js'

const copyrightYear = new Date().getFullYear()

export function PublicLayout() {
  const [menuPath, setMenuPath] = useState(null)
  const { pathname, hash } = useLocation()
  const menuOpen = menuPath === pathname
  const setMenuOpen = (open) => setMenuPath(open ? pathname : null)
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="sr-only z-70 rounded-lg bg-card p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-lg">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
          <Brand fullName />
          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
            {publicNavigation.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                aria-current={
                  to.includes('#')
                    ? pathname === '/' && hash === '#how-it-works'
                      ? 'location'
                      : 'false'
                    : 'page'
                }
                className={({ isActive }) =>
                  cn(
                    'text-xs font-medium transition-colors hover:text-foreground',
                    (to.includes('#') ? pathname === '/' && hash === '#how-it-works' : isActive)
                      ? 'text-primary'
                      : 'text-muted-foreground',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-3">
            <ThemeToggle />
            <Link to="/login" className="hidden text-xs font-medium sm:block">
              Log in
            </Link>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/register">
                Get Started
                <ArrowUpRight />
              </Link>
            </Button>
            <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogTitle>Explore Product & Agile</DialogTitle>
                <DialogDescription>Find your next step.</DialogDescription>
                <nav aria-label="Mobile navigation" className="grid gap-2">
                  {publicNavigation.map(({ label, to }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-3 text-sm hover:bg-muted"
                    >
                      {label}
                    </Link>
                  ))}
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm hover:bg-muted"
                  >
                    Log in
                  </Link>
                  <Button asChild>
                    <Link to="/register" onClick={() => setMenuOpen(false)}>
                      Get Started
                      <ArrowUpRight />
                    </Link>
                  </Button>
                </nav>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <footer className="mt-auto border-t">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:px-10">
          <div>
            <Brand fullName />
            <p className="mt-4 max-w-sm text-xs leading-6 text-muted-foreground">
              A calmer way to connect product thinking
              <br />
              with the work that brings it to life.
            </p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4"
          >
            {footerNavigation.map(({ title, links }) => (
              <div key={title}>
                <h2 className="mb-4 text-xs font-semibold">{title}</h2>
                <ul className="space-y-3">
                  {links.map(({ label, to }) => (
                    <li key={to}>
                      <Link
                        to={to}
                        className="text-xs leading-5 text-muted-foreground hover:text-foreground"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t px-5 py-5 text-[10px] text-muted-foreground sm:px-8 lg:px-10">
          <span>© {copyrightYear} AI Product & Agile Development Manager</span>
          <span>Product preview · Thoughtfully in progress</span>
        </div>
      </footer>
    </div>
  )
}
