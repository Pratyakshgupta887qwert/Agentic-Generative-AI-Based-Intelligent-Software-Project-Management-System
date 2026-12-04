import { protectedRequest } from '@/services/auth-api.js'

export type AgentKind = 'Requirements' | 'SprintPlanning' | 'RiskAnalysis' | 'Retrospective'
export interface Execution {
  context: AgentContext | null
  id: string
  agent: AgentKind
  status: 'Running' | 'Pending' | 'Approved' | 'Rejected' | 'Applied' | 'Failed' | 'Expired'
  sprintId: string | null
  output: Record<string, unknown> | null
  trace: { step: string; status: string; durationMs: number }[]
  appliedIds: string[]
  errorCode: string | null
  version: number
  startedAt: string
  completedAt: string | null
  provider: string
  model: string
  inputTokens: number | null
  outputTokens: number | null
}
export interface AgentContext {
  project: { id: string; name: string; agileVersion: number }
  stories: {
    id: string
    title: string
    status: string
    storyPoints: number | null
    sprintId: string | null
    dependencies: string[]
  }[]
  tasks: {
    id: string
    title: string
    status: string
    isBlocked: boolean
    blockerReason: string | null
  }[]
  sprint: { id: string; name: string; status: string; capacity: number } | null
  metrics: Record<string, number | null>
  evidence: { id: string; description: string; value: number | null; entityIds: string[] }[]
  limitations: string[]
}
export interface Feedback {
  id: string
  category: string
  topic: string
  content: string
  isPrivate: boolean
  canDelete: boolean
  createdAt: string
}
const root = (id: string) => `/api/projects/${id}/agents`
async function data<T>(path: string, method = 'GET', body?: object, timeout = 30000): Promise<T> {
  return (await protectedRequest(path, method, body, timeout)).data
}
export const agentsApi = {
  context: (id: string, sprintId: string) =>
    data<AgentContext>(`${root(id)}/context${sprintId ? `?sprintId=${sprintId}` : ''}`),
  history: (id: string) => data<Execution[]>(`${root(id)}/executions`),
  execution: (id: string, executionId: string) =>
    data<Execution>(`${root(id)}/executions/${executionId}`),
  run: (id: string, agent: AgentKind, sprintId: string, productDescription: string) =>
    data<Execution>(
      `${root(id)}/executions`,
      'POST',
      {
        agent,
        sprintId: sprintId || null,
        productDescription,
        clientRequestId: crypto.randomUUID(),
      },
      240000,
    ),
  decide: (id: string, execution: Execution, approve: boolean, output: Record<string, unknown>) =>
    data<Execution>(
      `${root(id)}/executions/${execution.id}/${approve ? 'approve' : 'reject'}`,
      'POST',
      { expectedVersion: execution.version, confirm: true, output },
    ),
  apply: (id: string, execution: Execution, selectedKeys: string[]) =>
    data<Execution>(`${root(id)}/executions/${execution.id}/apply`, 'POST', {
      expectedVersion: execution.version,
      confirm: true,
      selectedKeys,
    }),
  feedback: (id: string, sprintId: string) =>
    data<Feedback[]>(`${root(id)}/sprints/${sprintId}/feedback`),
  addFeedback: (
    id: string,
    sprintId: string,
    body: { content: string; category: string; topic: string; isPrivate: boolean },
  ) => data<Feedback>(`${root(id)}/sprints/${sprintId}/feedback`, 'POST', body),
  deleteFeedback: (id: string, feedbackId: string) =>
    data(`${root(id)}/feedback/${feedbackId}`, 'DELETE'),
  blocker: (
    id: string,
    taskId: string,
    expectedTaskVersion: number,
    blocked: boolean,
    reason: string,
  ) => data(`${root(id)}/tasks/${taskId}/blocker`, 'PUT', { expectedTaskVersion, blocked, reason }),
  dependencies: (
    id: string,
    storyId: string,
    expectedStoryVersion: number,
    dependsOnIds: string[],
  ) =>
    data(`${root(id)}/stories/${storyId}/dependencies`, 'PUT', {
      expectedStoryVersion,
      dependsOnIds,
    }),
}
