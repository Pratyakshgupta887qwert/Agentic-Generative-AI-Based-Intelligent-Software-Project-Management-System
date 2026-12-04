import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/contexts/auth-context.js'
import { WorkspaceContext } from '@/contexts/workspace-context.js'
import { managementApi } from '@/services/management-api.js'

export function WorkspaceProvider({ children }) {
  const { user } = useAuth()
  const storageKey = `agile.workspace.${user.id}`
  const [selected, setSelected] = useState(() => {
    try {
      return localStorage.getItem(storageKey)
    } catch {
      return null
    }
  })
  const query = useQuery({
    queryKey: ['management', 'workspaces', user.id],
    queryFn: managementApi.workspaces,
  })
  const workspaces = query.data || []
  const activeWorkspace =
    workspaces.find((workspace) => workspace.id === selected) || workspaces[0] || null
  const activeWorkspaceId = activeWorkspace?.id || null
  if (!query.isPending && !query.isError && selected !== activeWorkspaceId)
    setSelected(activeWorkspaceId)
  useEffect(() => {
    if (query.isPending || query.isError) return
    try {
      if (activeWorkspaceId) localStorage.setItem(storageKey, activeWorkspaceId)
      else localStorage.removeItem(storageKey)
    } catch {
      /* Browser preferences are optional. */
    }
  }, [activeWorkspaceId, storageKey, query.isPending, query.isError])
  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        activeWorkspaceId,
        setActiveWorkspaceId: (id) => {
          if (workspaces.some((workspace) => workspace.id === id)) setSelected(id)
        },
        isPending: query.isPending,
        error: query.error,
        refetch: query.refetch,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}
