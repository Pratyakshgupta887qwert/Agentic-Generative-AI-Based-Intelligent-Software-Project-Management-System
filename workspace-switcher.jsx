import { Link } from 'react-router-dom'
import { useId } from 'react'
import { useWorkspace } from '@/contexts/workspace-context.js'
import { nativeSelectClass } from './hooks.js'

export function WorkspaceSwitcher() {
  const id = useId()
  const { workspaces, activeWorkspaceId, setActiveWorkspaceId, isPending, error } = useWorkspace()
  if (isPending)
    return (
      <p role="status" className="text-xs text-muted-foreground">
        Loading workspaces…
      </p>
    )
  if (error)
    return (
      <Link to="/app/workspaces" className="text-xs text-destructive">
        Workspaces unavailable
      </Link>
    )
  if (!workspaces.length)
    return (
      <Link
        to="/app/workspaces"
        className="block rounded-lg border bg-card p-3 text-sm font-medium text-primary"
      >
        Create a workspace
      </Link>
    )
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
      >
        Current workspace
      </label>
      <select
        id={id}
        aria-label="Switch workspace"
        className={nativeSelectClass}
        value={activeWorkspaceId}
        onChange={(event) => setActiveWorkspaceId(event.target.value)}
      >
        {workspaces.map((workspace) => (
          <option key={workspace.id} value={workspace.id}>
            {workspace.name}
          </option>
        ))}
      </select>
    </div>
  )
}
