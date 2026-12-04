import { Link, NavLink, Outlet, useParams } from 'react-router-dom'

export function ProjectLayout() {
  const { projectId } = useParams()
  return (
    <>
      <nav
        aria-label="Project navigation"
        className="mx-auto mb-7 flex max-w-[1600px] flex-wrap gap-2 border-b pb-3"
      >
        {[
          ['', 'Overview'],
          ['/backlog', 'Backlog'],
          ['/sprints', 'Sprints'],
          ['/board', 'Board'],
          ['/reports', 'Reports'],
          ['/knowledge', 'Knowledge'],
          ...(import.meta.env.VITE_ENABLE_AGENTS === 'true' ? [['/agents', 'AI agents']] : []),
        ].map(([path, label]) => (
          <NavLink
            key={label}
            end={!path}
            to={`/app/projects/${projectId}${path}`}
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`
            }
          >
            {label}
          </NavLink>
        ))}
        <Link
          className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          to={`/app/ai/requirements?projectId=${projectId}`}
        >
          AI workspace
        </Link>
      </nav>
      <Outlet />
    </>
  )
}
