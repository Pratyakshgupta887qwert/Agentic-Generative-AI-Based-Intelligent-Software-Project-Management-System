import { protectedRequest } from '@/services/auth-api.js'

const queryString = (values) => {
  const params = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') params.set(key, String(value))
  })
  return params.size ? `?${params}` : ''
}
const get = async (path) => (await protectedRequest(path)).data
const send = async (path, method, body) => (await protectedRequest(path, method, body)).data
export const managementApi = {
  workspaces: () => get('/api/workspaces'),
  workspace: (id) => get(`/api/workspaces/${id}`),
  saveWorkspace: (id, body) =>
    send(id ? `/api/workspaces/${id}` : '/api/workspaces', id ? 'PUT' : 'POST', body),
  deleteWorkspace: (id, confirmationName) =>
    send(`/api/workspaces/${id}`, 'DELETE', { confirmationName }),
  members: (id) => get(`/api/workspaces/${id}/members`),
  updateMember: (id, userId, role) =>
    send(`/api/workspaces/${id}/members/${userId}`, 'PUT', { role }),
  removeMember: (id, userId) => send(`/api/workspaces/${id}/members/${userId}`, 'DELETE'),
  activity: (id) => get(`/api/workspaces/${id}/activity`),
  teams: (id) => get(`/api/workspaces/${id}/teams`),
  team: (id) => get(`/api/teams/${id}`),
  saveTeam: (workspaceId, id, body) =>
    send(
      id ? `/api/teams/${id}` : `/api/workspaces/${workspaceId}/teams`,
      id ? 'PUT' : 'POST',
      body,
    ),
  deleteTeam: (id, confirmationName) => send(`/api/teams/${id}`, 'DELETE', { confirmationName }),
  setTeamMember: (id, body) => send(`/api/teams/${id}/members`, 'PUT', body),
  removeTeamMember: (id, userId) => send(`/api/teams/${id}/members/${userId}`, 'DELETE'),
  projects: (values = {}) => get('/api/projects' + queryString(values)),
  project: (id) => get(`/api/projects/${id}`),
  saveProject: (id, body) =>
    send(id ? `/api/projects/${id}` : '/api/projects', id ? 'PUT' : 'POST', body),
  archiveProject: (id) => send(`/api/projects/${id}/archive`, 'POST'),
  deleteProject: (id, confirmationName) =>
    send(`/api/projects/${id}`, 'DELETE', { confirmationName }),
  dashboard: (workspaceId) => get('/api/dashboard' + queryString({ workspaceId })),
  sentInvitations: (id) => get(`/api/workspaces/${id}/invitations`),
  receivedInvitations: () => get('/api/invitations'),
  invitation: (id) => get(`/api/invitations/${id}`),
  invite: (id, body) => send(`/api/workspaces/${id}/invitations`, 'POST', body),
  respond: (id, token, decision) =>
    send(`/api/invitations/${id}/respond`, 'POST', { token, decision }),
  revoke: (id) => send(`/api/invitations/${id}/revoke`, 'POST'),
}
