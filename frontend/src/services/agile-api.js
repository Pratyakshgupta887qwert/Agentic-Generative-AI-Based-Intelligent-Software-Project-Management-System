import { protectedRequest } from '@/services/auth-api.js'

const root = (id) => `/api/projects/${id}/agile`
const params = (values = {}) => {
  const query = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) query.set(key, String(value))
  })
  return query.size ? `?${query}` : ''
}
const get = async (path) => (await protectedRequest(path)).data
const write = async (path, method, body) => (await protectedRequest(path, method, body)).data
export const agileApi = {
  context: (id) => get(`${root(id)}/context`),
  reports: (id) => get(`${root(id)}/reports`),
  list: (id, kind, query) => get(`${root(id)}/${kind}${params(query)}`),
  item: (id, kind, itemId) => get(`${root(id)}/${kind}/${itemId}`),
  save: (id, kind, itemId, body) =>
    write(`${root(id)}/${kind}${itemId ? '/' + itemId : ''}`, itemId ? 'PUT' : 'POST', body),
  remove: (id, kind, itemId, body) => write(`${root(id)}/${kind}/${itemId}`, 'DELETE', body),
  status: (id, kind, itemId, status, expectedVersion) =>
    write(`${root(id)}/${kind}/${itemId}/status`, 'PUT', { status, expectedVersion }),
  refine: (id, storyId, expectedVersion) =>
    write(`${root(id)}/stories/${storyId}/refine`, 'POST', { expectedVersion }),
  order: (id, storyIds, expectedVersion) =>
    write(`${root(id)}/backlog/order`, 'PUT', { storyIds, expectedVersion }),
  criterion: (id, storyId, criterionId, body) =>
    write(
      `${root(id)}/stories/${storyId}/criteria${criterionId ? '/' + criterionId : ''}`,
      criterionId ? 'PUT' : 'POST',
      body,
    ),
  removeCriterion: (id, storyId, criterionId, expectedVersion) =>
    write(`${root(id)}/stories/${storyId}/criteria/${criterionId}`, 'DELETE', { expectedVersion }),
  comments: (id, taskId) => get(`${root(id)}/tasks/${taskId}/comments`),
  comment: (id, taskId, commentId, body) =>
    write(
      `${root(id)}/tasks/${taskId}/comments${commentId ? '/' + commentId : ''}`,
      commentId ? 'PUT' : 'POST',
      body,
    ),
  removeComment: (id, taskId, commentId, expectedVersion) =>
    write(`${root(id)}/tasks/${taskId}/comments/${commentId}`, 'DELETE', { expectedVersion }),
  taskActivity: (id, taskId) => get(`${root(id)}/tasks/${taskId}/activity`),
  plan: (id, sprintId, body) => write(`${root(id)}/sprints/${sprintId}/plan`, 'PUT', body),
  start: (id, sprintId, body) => write(`${root(id)}/sprints/${sprintId}/start`, 'POST', body),
  complete: (id, sprintId, body) => write(`${root(id)}/sprints/${sprintId}/complete`, 'POST', body),
}
