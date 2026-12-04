import { useQuery, useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { agileApi } from '@/services/agile-api.js'

export const workStatuses = {
  Backlog: 'Backlog',
  ToDo: 'To Do',
  InProgress: 'In Progress',
  InReview: 'In Review',
  Done: 'Done',
}
export const priorities = ['Low', 'Medium', 'High', 'Critical']
export const nextStatuses = {
  Backlog: ['ToDo'],
  ToDo: ['Backlog', 'InProgress'],
  InProgress: ['ToDo', 'InReview'],
  InReview: ['InProgress', 'Done'],
  Done: ['InReview'],
}
export function useAgileContext(id) {
  return useQuery({ queryKey: ['agile', id, 'context'], queryFn: () => agileApi.context(id) })
}
export function useAgileItem(id, kind, itemId) {
  return useQuery({
    queryKey: ['agile', id, kind, itemId],
    queryFn: () => agileApi.item(id, kind, itemId),
    enabled: !!itemId,
  })
}
export function useAgileList(id, kind, filters) {
  return useInfiniteQuery({
    queryKey: ['agile', id, kind, filters],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      agileApi.list(id, kind, { ...filters, page: pageParam, pageSize: 100 }),
    getNextPageParam: (last) =>
      last.page * last.pageSize < last.totalCount ? last.page + 1 : undefined,
  })
}
export function useRefreshAgile(id) {
  const queries = useQueryClient()
  return async () => {
    await Promise.all([
      queries.invalidateQueries({ queryKey: ['agile', id] }),
      queries.invalidateQueries({ queryKey: ['management'] }),
    ])
  }
}
export function localDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
