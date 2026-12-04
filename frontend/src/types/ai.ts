export type AiOperation = 'Requirements' | 'Stories' | 'Tasks'
export type AiStatus = 'Running' | 'Pending' | 'Approved' | 'Rejected' | 'Failed' | 'Expired'
export interface RequirementsDraft {
  projectOverview: string
  problemStatement: string
  targetUsers: string[]
  mainObjectives: string[]
  functionalRequirements: string[]
  nonFunctionalRequirements: string[]
  coreFeatures: string[]
  assumptions: string[]
  dependencies: string[]
  potentialRisks: string[]
  clarifyingQuestions: string[]
}
export interface StorySuggestion {
  key: string
  title: string
  description: string
  userRole: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  suggestedStoryPoints: number
  acceptanceCriteria: string[]
  dependencies: string[]
}
export interface TaskSuggestion {
  key: string
  title: string
  description: string
  suggestedAssigneeRole: string
  estimatedHours: number
  dependencies: string[]
  requiredSkills: string[]
}
export type SuggestionsDraft = { stories: StorySuggestion[] } | { tasks: TaskSuggestion[] }
export type AiResult = RequirementsDraft | SuggestionsDraft
export interface AiGeneration {
  id: string
  clientRequestId: string
  projectId: string
  operation: AiOperation
  status: AiStatus
  provider: string
  model: string
  inputTokens: number | null
  outputTokens: number | null
  errorCode: string | null
  result: AiResult | null
  createdIds: string[]
  sourceUserStoryId: string | null
  sourceVersion: number | null
  version: number
  createdAt: string
  expiresAt: string
}
export interface ApprovedRequirements {
  id: string
  content: RequirementsDraft
  createdAt: string
  approvedBy: string
}
export interface GenerateRequest {
  clientRequestId: string
  operation: AiOperation
  input: string
  count: number
  requirementsId: string | null
  userStoryId: string | null
}
export interface ApproveRequest {
  expectedVersion: number
  result: AiResult
  selectedKeys: string[]
  epicId: string | null
  assigneeId: string | null
  confirmSave: true
}
export const suggestionItems = (result: AiResult) =>
  'stories' in result ? result.stories : 'tasks' in result ? result.tasks : []
