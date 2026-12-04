import { ArrowUpRight, CircleHelp, PanelLeftClose, PanelLeftOpen, Sparkles } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Brand } from '@/components/layout/brand.jsx'
import { Avatar } from '@/components/ui/avatar.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Tooltip } from '@/components/ui/tooltip.jsx'
import { appNavigation, resourceNavigation } from '@/constants/navigation.js'
import { cn } from '@/lib/utils.js'
import { WorkspaceSwitcher } from '@/components/management/workspace-switcher.jsx'
import { useAuth } from '@/contexts/auth-context.js'

export function Sidebar({ collapsed = false, onToggle, onNavigate, mobile = false }) {
  const { user } = useAuth()
  const item = ({ label, to, icon: Icon }) => {
    const link = (
      <NavLink
        key={to}
        to={to}
        onClick={onNavigate}
        aria-label={collapsed ? label : undefined}
        className={({ isActive }) =>
          cn(
            'flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors hover:bg-muted',
            collapsed && 'justify-center px-0',
            isActive
              ? 'bg-card font-medium text-primary shadow-xs ring-1 ring-border'
              : 'text-muted-foreground',
          )
        }
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {!collapsed && <span>{label}</span>}
      </NavLink>
    )
    return collapsed ? (
      <Tooltip key={to} content={label} side="right">
        {link}
      </Tooltip>
    ) : (
      link
    )
  }
  return (
    <aside
      aria-label={mobile ? 'Mobile workspace navigation' : 'Workspace sidebar'}
      className="flex h-full flex-col bg-sidebar px-3 py-5"
    >
      <div
        className={cn(
          'mb-7 flex items-center px-1',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        <Brand compact={collapsed} to="/app/dashboard" />
        {!collapsed && !mobile && (
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-muted-foreground"
            aria-label="Collapse sidebar"
            onClick={onToggle}
          >
            <PanelLeftClose />
          </Button>
        )}
      </div>
      {!collapsed && (
        <div className="mb-7">
          <WorkspaceSwitcher />
        </div>
      )}
      <nav aria-label="Workspace navigation" className="space-y-1">
        {!collapsed && (
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Workspace
          </p>
        )}
        {appNavigation.map(item)}
      </nav>
      <nav aria-label="Resources" className="mt-7 space-y-1">
        {!collapsed && (
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Resources
          </p>
        )}
        {resourceNavigation.map(item)}
      </nav>
      <div className="mt-auto pt-8">
        {!collapsed && (
          <div className="mb-4 rounded-xl border bg-card p-4">
            <Sparkles className="mb-3 size-4 text-primary" />
            <p className="text-xs font-semibold">A little clarity goes a long way.</p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Explore the product we're building.
            </p>
            <Link
              to="/features"
              onClick={onNavigate}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary"
            >
              Discover features
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        )}
        {collapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="mb-3 w-full"
            aria-label="Expand sidebar"
            onClick={onToggle}
          >
            <PanelLeftOpen />
          </Button>
        )}
        <Link
          to="/contact"
          onClick={onNavigate}
          className={cn(
            'mb-3 flex items-center gap-3 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-muted',
            collapsed && 'justify-center px-0',
          )}
          aria-label={collapsed ? 'Contact and help' : undefined}
        >
          <CircleHelp className="size-4 shrink-0" />
          {!collapsed && 'Contact & help'}
        </Link>
        <div
          className={cn('flex items-center gap-2.5 border-t pt-4', collapsed && 'justify-center')}
        >
          <Avatar name={user.fullName} src={user.profileImageUrl} className="size-8" />
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">{user.fullName}</p>
                <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{user.email}</p>
              </div>
              <Badge variant="neutral">Account</Badge>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}
