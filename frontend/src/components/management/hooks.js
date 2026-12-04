import { useQuery, useQueryClient } from '@tanstack/react-query'

export const statusNames = {
  Planning: 'Planning',
  Active: 'Active',
  OnHold: 'On Hold',
  Completed: 'Completed',
  Archived: 'Archived',
}
export const isAdmin = (workspace) => ['Owner', 'Admin'].includes(workspace?.role)
export const dateLabel = (date) =>
  date ? new Date(date.length === 10 ? date + 'T12:00:00' : date).toLocaleDateString() : 'Not set'
export const nativeSelectClass =
  'h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'
export function useManagementQuery(key, queryFn, enabled = true) {
  return useQuery({ queryKey: ['management', ...key], queryFn, enabled })
}
export function useRefreshManagement() {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: ['management'] })
}
